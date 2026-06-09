const jwt = require("jsonwebtoken");

const userAuthCheck = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "Access token missing" });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    if (decoded.role !== "customer") {
      return res
        .status(403)
        .json({ success: false, message: "Access denied: customers only" });
    }
    req.user = decoded;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({
        success: false,
        message: "Invalid or expired token",
        error: error.message,
      });
  }
};

module.exports = userAuthCheck;
