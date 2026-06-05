/**
 * Jest Global Setup – runs once before all test suites
 */
require("../app/config/dnsSetup");
const mongoose = require("mongoose");
require("dotenv").config({ quiet: true });

module.exports = async () => {
  process.env.JWT_SECRET_KEY = "test_jwt_secret_key_2026";
  process.env.JWT_REFRESH_SECRET_KEY = "test_refresh_secret_key_2026";
  process.env.SESSION_SECRET = "test_session_secret_2026";
  process.env.OTP_EXPIRY_MINUTES = "10";
  process.env.EMAIL_FROM = "test@test.com";
  process.env.NODE_ENV = "test";

  // Derive test DB from main connection string
  const mainUrl = process.env.MONGODB_URL || "";
  const testUrl = mainUrl
    ? mainUrl.replace(/\/([^/?]+)(\?|$)/, "/test_car_rental_jest$2")
    : "mongodb://localhost:27017/test_car_rental_jest";

  process.env.TEST_MONGODB_URL = testUrl;

  await mongoose.connect(testUrl);
  // Drop existing test DB for clean slate
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();

  console.log("\n🧪 Test database ready\n");
};
