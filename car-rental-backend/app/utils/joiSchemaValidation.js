const Joi = require("joi");

// ─── User Schemas ─────────────────────────────────────────────────────────────
const userRegisterSchema = Joi.object({
  userName: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(6).required(),
  licenseNumber: Joi.string().allow(null, "").optional(),
});

const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const verifyOtpSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required(),
});

const resendOtpSchema = Joi.object({
  email: Joi.string().email().required(),
});

// ─── Admin Schemas ────────────────────────────────────────────────────────────
const adminRegisterSchema = Joi.object({
  adminName: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().min(10).max(15).required(),
});

const adminLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// ─── Vehicle Schemas ──────────────────────────────────────────────────────────
const vehicleCreateSchema = Joi.object({
  make: Joi.string().trim().required(),
  model: Joi.string().trim().required(),
  type: Joi.string().valid("SUV", "Sedan", "Hatchback", "Bike").required(),
  year: Joi.number().integer().min(1990).max(new Date().getFullYear() + 1).required(),
  fuelType: Joi.string().valid("Petrol", "Diesel", "Electric", "CNG", "Hybrid").required(),
  seatingCapacity: Joi.number().integer().min(1).max(20).required(),
  location: Joi.string().trim().required(),
  dailyRate: Joi.number().positive().required(),
  isAvailable: Joi.boolean().optional(),
});

const vehicleUpdateSchema = Joi.object({
  make: Joi.string().trim().optional(),
  model: Joi.string().trim().optional(),
  type: Joi.string().valid("SUV", "Sedan", "Hatchback", "Bike").optional(),
  year: Joi.number().integer().min(1990).max(new Date().getFullYear() + 1).optional(),
  fuelType: Joi.string().valid("Petrol", "Diesel", "Electric", "CNG", "Hybrid").optional(),
  seatingCapacity: Joi.number().integer().min(1).max(20).optional(),
  location: Joi.string().trim().optional(),
  dailyRate: Joi.number().positive().optional(),
  isAvailable: Joi.boolean().optional(),
});

// ─── Booking Schemas ──────────────────────────────────────────────────────────
const bookingCreateSchema = Joi.object({
  vehicleId: Joi.string().hex().length(24).required(),
  startDate: Joi.date().iso().min("now").required(),
  endDate: Joi.date().iso().greater(Joi.ref("startDate")).required(),
});

// ─── Maintenance Schemas ──────────────────────────────────────────────────────
const maintenanceSchema = Joi.object({
  vehicleId: Joi.string().hex().length(24).required(),
  description: Joi.string().trim().required(),
  performedOn: Joi.date().iso().required(),
  performedBy: Joi.string().trim().required(),
});

// ─── Pricing Rule Schemas ─────────────────────────────────────────────────────
const pricingRuleSchema = Joi.object({
  vehicleType: Joi.string().valid("SUV", "Sedan", "Hatchback", "Bike").required(),
  season: Joi.string().trim().required(),
  fromDate: Joi.date().iso().required(),
  toDate: Joi.date().iso().greater(Joi.ref("fromDate")).required(),
  multiplier: Joi.number().positive().required(),
});

// ─── Validation Middleware Factory ─────────────────────────────────────────────
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map((d) => d.message);
    return res.status(422).json({ success: false, message: "Validation failed", errors: details });
  }
  next();
};

module.exports = {
  validate,
  userRegisterSchema,
  userLoginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  adminRegisterSchema,
  adminLoginSchema,
  vehicleCreateSchema,
  vehicleUpdateSchema,
  bookingCreateSchema,
  maintenanceSchema,
  pricingRuleSchema,
};
