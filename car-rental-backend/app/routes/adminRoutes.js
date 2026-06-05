const express = require("express");

const adminController = require("../controller/adminController");
const adminAuthCheck = require("../middleware/adminAuthCheck");
const upload = require("../utils/CloudinaryStorage");
const { validate, adminRegisterSchema, adminLoginSchema, maintenanceSchema, pricingRuleSchema } = require("../utils/joiSchemaValidation");

const router = express.Router();

// ─── Auth ─────────────────────────────────────────────────────────────────────
router.post("/register", validate(adminRegisterSchema), adminController.adminRegister);
router.post("/login", validate(adminLoginSchema), adminController.adminLogin);
router.post("/refresh-token", adminController.refreshToken);
router.post("/seed-test-admin", adminController.seedTestAdmin); // Development endpoint
router.post("/seed-test-vehicles", adminController.seedTestVehicles); // Development endpoint

// ─── Dashboard ────────────────────────────────────────────────────────────────
router.get("/dashboard", adminAuthCheck, adminController.getDashboardStats);

// ─── Users ────────────────────────────────────────────────────────────────────
router.get("/users", adminAuthCheck, adminController.getAllUsers);
router.get("/users/:id", adminAuthCheck, adminController.getUserById);
router.patch("/users/:id/verify-license", adminAuthCheck, adminController.verifyUserLicense);
router.patch("/users/:id/toggle-status", adminAuthCheck, adminController.toggleUserStatus);

// ─── Vehicles ─────────────────────────────────────────────────────────────────
router.get("/vehicles", adminAuthCheck, adminController.getAllVehicles);
router.get("/vehicles/:id", adminAuthCheck, adminController.getVehicleById);
router.post("/vehicles", adminAuthCheck, upload.single("vehicleImage"), adminController.addVehicle);
router.put("/vehicles/:id", adminAuthCheck, upload.single("vehicleImage"), adminController.updateVehicle);
router.delete("/vehicles/:id", adminAuthCheck, adminController.deleteVehicle);
router.patch("/vehicles/:id/toggle-availability", adminAuthCheck, adminController.toggleVehicleAvailability);

// ─── Bookings ─────────────────────────────────────────────────────────────────
router.get("/bookings", adminAuthCheck, adminController.getAllBookings);
router.patch("/bookings/:id/status", adminAuthCheck, adminController.updateBookingStatus);

// ─── Maintenance ──────────────────────────────────────────────────────────────
router.get("/maintenance", adminAuthCheck, adminController.getMaintenanceLogs);
router.post("/maintenance", adminAuthCheck, validate(maintenanceSchema), adminController.addMaintenanceLog);
router.delete("/maintenance/:id", adminAuthCheck, adminController.deleteMaintenanceLog);

// ─── Pricing Rules ────────────────────────────────────────────────────────────
router.get("/pricing-rules", adminAuthCheck, adminController.getAllPricingRules);
router.post("/pricing-rules", adminAuthCheck, validate(pricingRuleSchema), adminController.addPricingRule);
router.put("/pricing-rules/:id", adminAuthCheck, adminController.updatePricingRule);
router.delete("/pricing-rules/:id", adminAuthCheck, adminController.deletePricingRule);

// ─── Analytics ────────────────────────────────────────────────────────────────
router.get("/analytics/revenue", adminAuthCheck, adminController.getRevenueAnalytics);

module.exports = router;
