const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const AdminModel = require("../models/admin");
const UserModel = require("../models/users");
const VehicleModel = require("../models/vehicles");
const BookingModel = require("../models/bookings");
const MaintenanceLogModel = require("../models/maintenance");
const PricingRuleModel = require("../models/pricingRule");

class AdminPanelController {
  // ─── Login Page ───────────────────────────────────────────────────────────
  showLoginPage(req, res) {
    if (req.session && req.session.admin) return res.redirect("/admin-panel/dashboard");
    res.render("admin/login", { error: null, title: "Admin Login" });
  }

  async handleLogin(req, res) {
    try {
      const { email, password } = req.body;
      const admin = await AdminModel.findOne({ email: email?.toLowerCase() });
      if (!admin || admin.isActive !== "Active") {
        return res.render("admin/login", { error: "Invalid credentials or inactive account", title: "Admin Login" });
      }
      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) return res.render("admin/login", { error: "Invalid email or password", title: "Admin Login" });

      req.session.admin = { id: admin._id, adminName: admin.adminName, email: admin.email, role: admin.role };
      return res.redirect("/admin-panel/dashboard");
    } catch (err) {
      return res.render("admin/login", { error: err.message, title: "Admin Login" });
    }
  }

  handleLogout(req, res) {
    req.session.destroy(() => {
      res.redirect("/admin-panel/login");
    });
  }

  // ─── Dashboard ────────────────────────────────────────────────────────────
  async showDashboard(req, res) {
    try {
      const [totalUsers, totalVehicles, totalBookings, revenueResult, availableVehicles, recentBookings, bookingsByStatus] = await Promise.all([
        UserModel.countDocuments({ role: "customer" }),
        VehicleModel.countDocuments(),
        BookingModel.countDocuments(),
        BookingModel.aggregate([
          { $match: { status: { $in: ["confirmed", "completed"] } } },
          { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ]),
        VehicleModel.countDocuments({ isAvailable: true }),
        BookingModel.aggregate([
          { $sort: { bookedAt: -1 } },
          { $limit: 8 },
          { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
          { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
          { $lookup: { from: "vehicles", localField: "vehicleId", foreignField: "_id", as: "vehicle" } },
          { $unwind: { path: "$vehicle", preserveNullAndEmptyArrays: true } },
          { $project: { _id: 1, status: 1, totalAmount: 1, startDate: 1, endDate: 1, bookedAt: 1, "user.userName": 1, "vehicle.make": 1, "vehicle.model": 1 } },
        ]),
        BookingModel.aggregate([
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
      ]);

      const stats = {
        totalUsers,
        totalVehicles,
        availableVehicles,
        totalBookings,
        totalRevenue: revenueResult[0]?.total || 0,
      };
      const statusMap = {};
      bookingsByStatus.forEach((s) => { statusMap[s._id] = s.count; });

      res.render("admin/dashboard", { title: "Dashboard", admin: req.session.admin, stats, recentBookings, statusMap });
    } catch (err) {
      res.render("admin/error", { title: "Error", message: err.message });
    }
  }

  // ─── Vehicles ─────────────────────────────────────────────────────────────
  async showVehicles(req, res) {
    try {
      const vehicles = await VehicleModel.aggregate([{ $sort: { createdAt: -1 } }]);
      res.render("admin/vehicles", { title: "Vehicles", admin: req.session.admin, vehicles, success: req.query.success || null, error: req.query.error || null });
    } catch (err) {
      res.render("admin/error", { title: "Error", message: err.message });
    }
  }

  // ─── Users ────────────────────────────────────────────────────────────────
  async showUsers(req, res) {
    try {
      const users = await UserModel.aggregate([
        { $match: { role: "customer" } },
        { $project: { password: 0, refreshToken: 0 } },
        { $sort: { createdAt: -1 } },
      ]);
      res.render("admin/users", { title: "Customers", admin: req.session.admin, users, success: req.query.success || null });
    } catch (err) {
      res.render("admin/error", { title: "Error", message: err.message });
    }
  }

  // ─── Bookings ─────────────────────────────────────────────────────────────
  async showBookings(req, res) {
    try {
      const statusFilter = req.query.status || null;
      const match = {};
      if (statusFilter) match.status = statusFilter;

      const bookings = await BookingModel.aggregate([
        { $match: match },
        { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "vehicles", localField: "vehicleId", foreignField: "_id", as: "vehicle" } },
        { $unwind: { path: "$vehicle", preserveNullAndEmptyArrays: true } },
        { $sort: { bookedAt: -1 } },
        { $project: { _id: 1, status: 1, totalAmount: 1, startDate: 1, endDate: 1, bookedAt: 1, "user.userName": 1, "user.email": 1, "vehicle.make": 1, "vehicle.model": 1, "vehicle.type": 1 } },
      ]);
      res.render("admin/bookings", { title: "Bookings", admin: req.session.admin, bookings, statusFilter });
    } catch (err) {
      res.render("admin/error", { title: "Error", message: err.message });
    }
  }

  // ─── Maintenance ──────────────────────────────────────────────────────────
  async showMaintenance(req, res) {
    try {
      const logs = await MaintenanceLogModel.aggregate([
        { $lookup: { from: "vehicles", localField: "vehicleId", foreignField: "_id", as: "vehicle" } },
        { $unwind: { path: "$vehicle", preserveNullAndEmptyArrays: true } },
        { $sort: { performedOn: -1 } },
        { $project: { _id: 1, description: 1, performedOn: 1, performedBy: 1, "vehicle._id": 1, "vehicle.make": 1, "vehicle.model": 1 } },
      ]);
      const vehicles = await VehicleModel.aggregate([{ $sort: { make: 1 } }]);
      res.render("admin/maintenance", { title: "Maintenance Logs", admin: req.session.admin, logs, vehicles, success: req.query.success || null });
    } catch (err) {
      res.render("admin/error", { title: "Error", message: err.message });
    }
  }

  // ─── Pricing Rules ────────────────────────────────────────────────────────
  async showPricingRules(req, res) {
    try {
      const rules = await PricingRuleModel.aggregate([{ $sort: { fromDate: 1 } }]);
      res.render("admin/pricing", { title: "Pricing Rules", admin: req.session.admin, rules, success: req.query.success || null });
    } catch (err) {
      res.render("admin/error", { title: "Error", message: err.message });
    }
  }
}

module.exports = new AdminPanelController();
