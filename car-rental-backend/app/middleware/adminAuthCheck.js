const { getBearerToken, verifyAccessToken } = require("../utils/tokenUtils");

const adminAuthCheck = (req, res, next) => {
  try {
    const token = getBearerToken(req.headers.authorization);
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Access token missing" });
    }
    const decoded = verifyAccessToken(token);
    if (decoded.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Access denied: admins only" });
    }
    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(error.statusCode || 401).json({
      success: false,
      message: error.statusCode === 500 ? "Authentication is not configured" : "Invalid or expired token",
    });
  }
};

module.exports = adminAuthCheck;
