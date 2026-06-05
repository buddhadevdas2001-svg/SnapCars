/**
 * Per-test-file setup/teardown
 * Included via jest setupFilesAfterFramework
 */
const mongoose = require("mongoose");
require("dotenv").config({ quiet: true });

process.env.JWT_SECRET_KEY = process.env.JWT_SECRET_KEY || "test_jwt_secret_key_2026";
process.env.JWT_REFRESH_SECRET_KEY = process.env.JWT_REFRESH_SECRET_KEY || "test_refresh_secret_key_2026";
process.env.SESSION_SECRET = "test_session_secret_2026";
process.env.OTP_EXPIRY_MINUTES = "10";
process.env.EMAIL_FROM = "test@test.com";
process.env.NODE_ENV = "test";

beforeAll(async () => {
  const testUrl = process.env.TEST_MONGODB_URL || process.env.MONGODB_URL;
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testUrl);
  }
}, 20000);

afterEach(async () => {
  // Clear all collections after each test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  // Don't disconnect – globalTeardown handles that
});
