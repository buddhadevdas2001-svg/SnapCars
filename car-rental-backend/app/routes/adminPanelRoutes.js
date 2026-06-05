const express = require("express");
const router = express.Router();
const adminPanelController = require("../controller/adminPanelController");
const adminPanelAuth = require("../middleware/adminPanelAuth");
const adminController = require("../controller/adminController");
const upload = require("../utils/CloudinaryStorage");

// ─── Auth ─────────────────────────────────────────────────────────────────────
router.get("/login", adminPanelController.showLoginPage);
router.post("/login", adminPanelController.handleLogin);
router.get("/logout", adminPanelController.handleLogout);

// ─── Protected Views ──────────────────────────────────────────────────────────
router.get("/dashboard", adminPanelAuth, adminPanelController.showDashboard);
router.get("/vehicles", adminPanelAuth, adminPanelController.showVehicles);
router.get("/users", adminPanelAuth, adminPanelController.showUsers);
router.get("/bookings", adminPanelAuth, adminPanelController.showBookings);
router.get("/maintenance", adminPanelAuth, adminPanelController.showMaintenance);
router.get("/pricing-rules", adminPanelAuth, adminPanelController.showPricingRules);

// ─── Vehicle Actions (form-based) ─────────────────────────────────────────────
router.post("/vehicles/add", adminPanelAuth, upload.single("vehicleImage"), async (req, res) => {
  try {
    const { make, model, type, year, fuelType, seatingCapacity, location, dailyRate } = req.body;
    if (!req.file) return res.redirect("/admin-panel/vehicles?error=Image+required");
    const VehicleModel = require("../models/vehicles");
    await VehicleModel.create({ make, model, type, year: parseInt(year), vehicleImage: req.file.path, fuelType, seatingCapacity: parseInt(seatingCapacity), location, dailyRate: parseFloat(dailyRate) });
    res.redirect("/admin-panel/vehicles?success=Vehicle+added+successfully");
  } catch (err) {
    res.redirect("/admin-panel/vehicles?error=" + encodeURIComponent(err.message));
  }
});

router.post("/vehicles/:id/delete", adminPanelAuth, async (req, res) => {
  try {
    const VehicleModel = require("../models/vehicles");
    await VehicleModel.findByIdAndDelete(req.params.id);
    res.redirect("/admin-panel/vehicles?success=Vehicle+deleted");
  } catch (err) {
    res.redirect("/admin-panel/vehicles?error=" + encodeURIComponent(err.message));
  }
});

router.post("/vehicles/:id/toggle", adminPanelAuth, async (req, res) => {
  try {
    const VehicleModel = require("../models/vehicles");
    const v = await VehicleModel.findById(req.params.id);
    v.isAvailable = !v.isAvailable;
    await v.save();
    res.redirect("/admin-panel/vehicles?success=Availability+updated");
  } catch (err) {
    res.redirect("/admin-panel/vehicles?error=" + encodeURIComponent(err.message));
  }
});

// ─── User Actions ─────────────────────────────────────────────────────────────
router.post("/users/:id/verify-license", adminPanelAuth, async (req, res) => {
  try {
    const UserModel = require("../models/users");
    await UserModel.findByIdAndUpdate(req.params.id, { isLicenseVerified: true });
    res.redirect("/admin-panel/users?success=License+verified");
  } catch (err) {
    res.redirect("/admin-panel/users?error=" + encodeURIComponent(err.message));
  }
});

router.post("/users/:id/toggle-status", adminPanelAuth, async (req, res) => {
  try {
    const UserModel = require("../models/users");
    const user = await UserModel.findById(req.params.id);
    user.isActive = user.isActive === "Active" ? "Inactive" : "Active";
    await user.save();
    res.redirect("/admin-panel/users?success=Status+updated");
  } catch (err) {
    res.redirect("/admin-panel/users?error=" + encodeURIComponent(err.message));
  }
});

// ─── Booking Actions ──────────────────────────────────────────────────────────
router.post("/bookings/:id/status", adminPanelAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const BookingModel = require("../models/bookings");
    const AvailabilityModel = require("../models/availability");
    const booking = await BookingModel.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (status === "cancelled" || status === "completed") {
      await AvailabilityModel.updateMany({ bookingId: booking._id }, { isBooked: false, bookingId: null });
    }
    res.redirect("/admin-panel/bookings?success=Booking+status+updated");
  } catch (err) {
    res.redirect("/admin-panel/bookings?error=" + encodeURIComponent(err.message));
  }
});

// ─── Maintenance Actions ──────────────────────────────────────────────────────
router.post("/maintenance/add", adminPanelAuth, async (req, res) => {
  try {
    const { vehicleId, description, performedOn, performedBy } = req.body;
    const MaintenanceLogModel = require("../models/maintenance");
    const VehicleModel = require("../models/vehicles");
    await MaintenanceLogModel.create({ vehicleId, description, performedOn, performedBy });
    await VehicleModel.findByIdAndUpdate(vehicleId, { isAvailable: false });
    res.redirect("/admin-panel/maintenance?success=Log+added+and+vehicle+marked+unavailable");
  } catch (err) {
    res.redirect("/admin-panel/maintenance?error=" + encodeURIComponent(err.message));
  }
});

router.post("/maintenance/:id/delete", adminPanelAuth, async (req, res) => {
  try {
    const MaintenanceLogModel = require("../models/maintenance");
    await MaintenanceLogModel.findByIdAndDelete(req.params.id);
    res.redirect("/admin-panel/maintenance?success=Log+deleted");
  } catch (err) {
    res.redirect("/admin-panel/maintenance?error=" + encodeURIComponent(err.message));
  }
});

// ─── Pricing Rule Actions ─────────────────────────────────────────────────────
router.post("/pricing-rules/add", adminPanelAuth, async (req, res) => {
  try {
    const PricingRuleModel = require("../models/pricingRule");
    await PricingRuleModel.create(req.body);
    res.redirect("/admin-panel/pricing-rules?success=Pricing+rule+added");
  } catch (err) {
    res.redirect("/admin-panel/pricing-rules?error=" + encodeURIComponent(err.message));
  }
});

router.post("/pricing-rules/:id/delete", adminPanelAuth, async (req, res) => {
  try {
    const PricingRuleModel = require("../models/pricingRule");
    await PricingRuleModel.findByIdAndDelete(req.params.id);
    res.redirect("/admin-panel/pricing-rules?success=Pricing+rule+deleted");
  } catch (err) {
    res.redirect("/admin-panel/pricing-rules?error=" + encodeURIComponent(err.message));
  }
});

module.exports = router;
