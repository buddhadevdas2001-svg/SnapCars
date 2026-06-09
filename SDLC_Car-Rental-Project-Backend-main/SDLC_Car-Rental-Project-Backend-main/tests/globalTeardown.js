/**
 * Jest Global Teardown – runs once after all test suites
 */
const mongoose = require("mongoose");
require("dotenv").config({ quiet: true });

module.exports = async () => {
  const testUrl = process.env.TEST_MONGODB_URL || process.env.MONGODB_URL;
  if (testUrl) {
    await mongoose.connect(testUrl);
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    console.log("\n✅ Test database cleaned up\n");
  }
};
