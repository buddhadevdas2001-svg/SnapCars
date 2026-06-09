const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["SUV", "Sedan", "Hatchback", "Bike", "Luxury Car"],
      required: true,
    },
    year: { type: Number, required: true },
    vehicleImage: { type: String, required: true, default: "" },
    fuelType: {
      type: String,
      enum: ["Petrol", "Diesel", "Electric", "CNG", "Hybrid"],
      required: true,
    },
    seatingCapacity: { type: Number, required: true },
    location: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
    dailyRate: { type: Number, required: true },
  },
  { timestamps: true, versionKey: false }
);

vehicleSchema.index({ location: 1, type: 1, isAvailable: 1 });

const VehicleModel = mongoose.model("Vehicle", vehicleSchema);
module.exports = VehicleModel;
