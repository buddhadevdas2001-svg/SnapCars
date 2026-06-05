const jwt = require("jsonwebtoken");

const ACCESS_SECRET = "JWT_SECRET_KEY";
const REFRESH_SECRET = "JWT_REFRESH_SECRET_KEY";

const getRequiredEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    const error = new Error(`${name} is not configured`);
    error.statusCode = 500;
    throw error;
  }
  return value;
};

const getBearerToken = (authHeader) => {
  if (typeof authHeader !== "string") return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
};

const signAccessToken = (payload) =>
  jwt.sign(payload, getRequiredEnv(ACCESS_SECRET), { expiresIn: "15m" });

const signRefreshToken = (payload) =>
  jwt.sign(payload, getRequiredEnv(REFRESH_SECRET), { expiresIn: "7d" });

const verifyAccessToken = (token) => jwt.verify(token, getRequiredEnv(ACCESS_SECRET));

const verifyRefreshToken = (token) => jwt.verify(token, getRequiredEnv(REFRESH_SECRET));

module.exports = {
  getBearerToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
