const mongoose = require("mongoose");

const PricingRuleSchema = new mongoose.Schema(
  {
    vehicleType: {
      type: String,
      enum: ["SUV", "Sedan", "Hatchback", "Bike"],
      required: true,
    },
    season: { type: String, required: true, trim: true },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    multiplier: { type: Number, required: true, default: 1.0 },
  },
  { timestamps: true, versionKey: false }
);

const PricingRuleModel = mongoose.model("PricingRule", PricingRuleSchema);

module.exports = PricingRuleModel;
