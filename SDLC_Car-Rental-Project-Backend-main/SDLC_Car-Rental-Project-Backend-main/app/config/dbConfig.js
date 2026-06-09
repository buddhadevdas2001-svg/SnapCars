// dotenv loaded in app.js entry
const mongoose = require("mongoose");

let isLocalMode = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URL, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
    });
    if (conn) {
      console.log("✅ Database connected successfully (MongoDB Atlas)");
    }
  } catch (error) {
    console.warn("⚠️  MongoDB Atlas unavailable:", error.message);
    console.log("🔄 Switching to local JSON file database...");
    isLocalMode = true;
    
    // Set local fallback database mode in resolver
    const modelResolver = require("../utils/modelResolver");
    modelResolver.setLocalMode();
    
    class LocalObjectId {
      constructor(id) {
        this.id = String(id);
      }
      toString() {
        return this.id;
      }
      toJSON() {
        return this.id;
      }
    }

    // Also patch mongoose.Types.ObjectId to work with string IDs
    const OriginalObjectId = mongoose.Types.ObjectId;
    mongoose.Types.ObjectId = function(id) {
      if (typeof id === 'string' && id.length === 24) {
        return new LocalObjectId(id);
      }
      try {
        return new OriginalObjectId(id);
      } catch {
        return new LocalObjectId(id);
      }
    };
    
    console.log("✅ Local JSON database ready");
  }
};

const isLocal = () => isLocalMode;

module.exports = connectDB;
module.exports.isLocal = isLocal;
