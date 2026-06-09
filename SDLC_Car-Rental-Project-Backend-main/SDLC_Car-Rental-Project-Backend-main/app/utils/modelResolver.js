// Smart model resolver — returns either Mongoose model or local JSON model
// depending on whether MongoDB is connected

const mongoose = require("mongoose");

let localDb = null;
let useLocal = false;

const modelMap = {};

function setLocalMode() {
  useLocal = true;
  localDb = require("../config/localDb");
}

function getModel(name) {
  if (useLocal && localDb) {
    const map = {
      'User': localDb.UserModel,
      'Vehicle': localDb.VehicleModel,
      'Booking': localDb.BookingModel,
      'Otp': localDb.OtpModel,
      'Availability': localDb.AvailabilityModel,
      'Admin': localDb.AdminModel,
      'Maintenance': localDb.MaintenanceModel,
      'PricingRule': localDb.PricingRuleModel,
    };
    return map[name] || null;
  }
  
  try {
    return mongoose.model(name);
  } catch {
    return null;
  }
}

module.exports = { getModel, setLocalMode };
