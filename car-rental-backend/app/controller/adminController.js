const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const AdminModel = require("../models/admin");
const UserModel = require("../models/users");
const VehicleModel = require("../models/vehicles");
const BookingModel = require("../models/bookings");
const AvailabilityModel = require("../models/availability");
const MaintenanceLogModel = require("../models/maintenance");
const PricingRuleModel = require("../models/pricingRule");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/tokenUtils");

class AdminController {
  // ─── Register ─────────────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/register:
   *   post:
   *     summary: Register a new admin
   *     tags: [Admin Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [adminName, email, password, phone]
   *             properties:
   *               adminName: { type: string, example: "Super Admin" }
   *               email: { type: string, example: "admin@carrental.com" }
   *               password: { type: string, example: "admin123" }
   *               phone: { type: string, example: "9876543210" }
   *     responses:
   *       201: { description: Admin registered }
   *       409: { description: Email already exists }
   */
  async adminRegister(req, res) {
    try {
      const { adminName, email, password, phone } = req.body;
      const existing = await AdminModel.findOne({ email: email.toLowerCase() });
      if (existing)
        return res
          .status(409)
          .json({
            success: false,
            message: "Admin already exists with this email",
          });

      const hashed = await bcrypt.hash(password, 10);
      const admin = await AdminModel.create({
        adminName,
        email: email.toLowerCase(),
        password: hashed,
        phone,
      });

      return res.status(201).json({
        success: true,
        message: "Admin registered successfully",
        data: {
          id: admin._id,
          adminName: admin.adminName,
          email: admin.email,
          role: admin.role,
        },
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Login ────────────────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/login:
   *   post:
   *     summary: Admin login
   *     tags: [Admin Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email, password]
   *             properties:
   *               email: { type: string }
   *               password: { type: string }
   *     responses:
   *       200: { description: Login success with tokens }
   *       401: { description: Invalid credentials }
   */
  async adminLogin(req, res) {
    try {
      const { email, password } = req.body;
      const admin = await AdminModel.findOne({ email: email.toLowerCase() });
      if (!admin || admin.role !== "admin") {
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      }
      if (admin.isActive !== "Active") {
        return res
          .status(403)
          .json({ success: false, message: "Admin account is inactive" });
      }
      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch)
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });

      const accessToken = signAccessToken({
        userId: admin._id,
        adminName: admin.adminName,
        email: admin.email,
        role: admin.role,
      });
      const refreshToken = signRefreshToken({ userId: admin._id });
      admin.refreshToken = refreshToken;
      await admin.save();

      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          adminId: admin._id,
          adminName: admin.adminName,
          email: admin.email,
          role: admin.role,
        },
        tokens: { accessToken, refreshToken },
      });
    } catch (err) {
      const status = err.statusCode || 500;
      return res.status(status).json({
        success: false,
        message: err.statusCode === 500 ? "Authentication is not configured" : err.message,
      });
    }
  }

  // ─── Refresh Token ────────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/refresh-token:
   *   post:
   *     summary: Refresh admin access token
   *     tags: [Admin Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [refreshToken]
   *             properties:
   *               refreshToken: { type: string }
   *     responses:
   *       200: { description: New access token generated, properties: { success: { type: boolean }, accessToken: { type: string } } }
   *       401: { description: Invalid or expired refresh token }
   *       500: { description: Server error }
   */
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken)
        return res
          .status(401)
          .json({ success: false, message: "Refresh token required" });
      const decoded = verifyRefreshToken(refreshToken);
      const admin = await AdminModel.findById(decoded.userId);
      if (!admin || admin.refreshToken !== refreshToken) {
        return res
          .status(401)
          .json({ success: false, message: "Invalid refresh token" });
      }
      const accessToken = signAccessToken({
        userId: admin._id,
        adminName: admin.adminName,
        email: admin.email,
        role: admin.role,
      });
      return res.status(200).json({ success: true, accessToken });
    } catch (err) {
      return res.status(err.statusCode || 401).json({
        success: false,
        message: err.statusCode === 500 ? "Authentication is not configured" : "Invalid or expired refresh token",
      });
    }
  }

  // ─── Dashboard Stats ──────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/dashboard:
   *   get:
   *     summary: Get dashboard statistics
   *     tags: [Admin - Dashboard]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200: { description: Dashboard stats }
   */
  async getDashboardStats(req, res) {
    try {
      const [
        totalUsers,
        totalVehicles,
        totalBookings,
        revenue,
        availableVehicles,
        recentBookings,
      ] = await Promise.all([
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
          { $limit: 5 },
          {
            $lookup: {
              from: "users",
              localField: "userId",
              foreignField: "_id",
              as: "user",
            },
          },
          { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
          {
            $lookup: {
              from: "vehicles",
              localField: "vehicleId",
              foreignField: "_id",
              as: "vehicle",
            },
          },
          { $unwind: { path: "$vehicle", preserveNullAndEmptyArrays: true } },
          {
            $project: {
              _id: 1,
              status: 1,
              totalAmount: 1,
              startDate: 1,
              endDate: 1,
              bookedAt: 1,
              "user.userName": 1,
              "user.email": 1,
              "vehicle.make": 1,
              "vehicle.model": 1,
            },
          },
        ]),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          totalUsers,
          totalVehicles,
          availableVehicles,
          totalBookings,
          totalRevenue: revenue[0]?.total || 0,
          recentBookings,
        },
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Users Management ─────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/users:
   *   get:
   *     summary: Get all customers
   *     tags: [Admin - Users]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200: { description: User list }
   */
  async getAllUsers(req, res) {
    try {
      const users = await UserModel.aggregate([
        { $match: { role: "customer" } },
        { $project: { password: 0, refreshToken: 0 } },
        { $sort: { createdAt: -1 } },
      ]);
      return res
        .status(200)
        .json({ success: true, count: users.length, data: users });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/users/{id}:
   *   get:
   *     summary: Get customer details by ID
   *     tags: [Admin - Users]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *         description: User ID
   *     responses:
   *       200: { description: User details }
   *       404: { description: User not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async getUserById(req, res) {
    try {
      const result = await UserModel.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(req.params.id) } },
        { $project: { password: 0, refreshToken: 0 } },
      ]);
      if (!result.length)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      return res.status(200).json({ success: true, data: result[0] });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/users/{id}/verify-license:
   *   patch:
   *     summary: Verify user's driving license
   *     tags: [Admin - Users]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: License verified }
   */
  async verifyUserLicense(req, res) {
    try {
      const user = await UserModel.findByIdAndUpdate(
        req.params.id,
        { isLicenseVerified: true },
        { new: true, select: "-password -refreshToken" },
      );
      if (!user)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      return res
        .status(200)
        .json({
          success: true,
          message: "License verified successfully",
          data: user,
        });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/users/{id}/toggle-status:
   *   patch:
   *     summary: Toggle user active/inactive status
   *     tags: [Admin - Users]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: User status toggled }
   *       404: { description: User not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async toggleUserStatus(req, res) {
    try {
      const user = await UserModel.findById(req.params.id);
      if (!user)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      user.isActive = user.isActive === "Active" ? "Inactive" : "Active";
      await user.save();
      return res
        .status(200)
        .json({
          success: true,
          message: `User ${user.isActive}`,
          data: { isActive: user.isActive },
        });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Vehicles Management ──────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/vehicles:
   *   post:
   *     summary: Add a new vehicle
   *     tags: [Admin - Vehicles]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             required: [make, model, type, year, fuelType, seatingCapacity, location, dailyRate]
   *             properties:
   *               make: { type: string }
   *               model: { type: string }
   *               type: { type: string, enum: [SUV, Sedan, Hatchback, Bike] }
   *               year: { type: integer }
   *               fuelType: { type: string }
   *               seatingCapacity: { type: integer }
   *               location: { type: string }
   *               dailyRate: { type: number }
   *               vehicleImage: { type: string, format: binary }
   *     responses:
   *       201: { description: Vehicle added }
   */
  async addVehicle(req, res) {
    try {
      const {
        make,
        model,
        type,
        year,
        fuelType,
        seatingCapacity,
        location,
        dailyRate,
      } = req.body;
      if (!req.file)
        return res
          .status(400)
          .json({ success: false, message: "Vehicle image is required" });

      const vehicle = await VehicleModel.create({
        make,
        model,
        type,
        year: parseInt(year),
        vehicleImage: req.file.path,
        fuelType,
        seatingCapacity: parseInt(seatingCapacity),
        location,
        dailyRate: parseFloat(dailyRate),
      });
      return res
        .status(201)
        .json({
          success: true,
          message: "Vehicle added successfully",
          data: vehicle,
        });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/vehicles:
   *   get:
   *     summary: Get all vehicles with filters
   *     tags: [Admin - Vehicles]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: type
   *         schema: { type: string, enum: [SUV, Sedan, Hatchback, Bike] }
   *       - in: query
   *         name: location
   *         schema: { type: string }
   *       - in: query
   *         name: isAvailable
   *         schema: { type: boolean }
   *     responses:
   *       200: { description: Vehicle list }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async getAllVehicles(req, res) {
    try {
      const { type, location, isAvailable } = req.query;
      const match = {};
      if (type) match.type = type;
      if (location) match.location = { $regex: location, $options: "i" };
      if (isAvailable !== undefined) match.isAvailable = isAvailable === "true";

      const vehicles = await VehicleModel.aggregate([
        { $match: match },
        { $sort: { createdAt: -1 } },
      ]);
      return res
        .status(200)
        .json({ success: true, count: vehicles.length, data: vehicles });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/vehicles/{id}:
   *   get:
   *     summary: Get vehicle details by ID
   *     tags: [Admin - Vehicles]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: Vehicle details }
   *       404: { description: Vehicle not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async getVehicleById(req, res) {
    try {
      const result = await VehicleModel.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(req.params.id) } },
      ]);
      if (!result.length)
        return res
          .status(404)
          .json({ success: false, message: "Vehicle not found" });
      return res.status(200).json({ success: true, data: result[0] });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/vehicles/{id}:
   *   put:
   *     summary: Update vehicle details
   *     tags: [Admin - Vehicles]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     requestBody:
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               make: { type: string }
   *               model: { type: string }
   *               year: { type: integer }
   *               dailyRate: { type: number }
   *               vehicleImage: { type: string, format: binary }
   *     responses:
   *       200: { description: Vehicle updated }
   *       404: { description: Vehicle not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async updateVehicle(req, res) {
    try {
      const updateData = { ...req.body };
      if (req.file) updateData.vehicleImage = req.file.path;
      if (updateData.year) updateData.year = parseInt(updateData.year);
      if (updateData.dailyRate)
        updateData.dailyRate = parseFloat(updateData.dailyRate);
      if (updateData.seatingCapacity)
        updateData.seatingCapacity = parseInt(updateData.seatingCapacity);

      const vehicle = await VehicleModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true },
      );
      if (!vehicle)
        return res
          .status(404)
          .json({ success: false, message: "Vehicle not found" });
      return res
        .status(200)
        .json({ success: true, message: "Vehicle updated", data: vehicle });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/vehicles/{id}:
   *   delete:
   *     summary: Delete vehicle
   *     tags: [Admin - Vehicles]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: Vehicle deleted }
   *       404: { description: Vehicle not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async deleteVehicle(req, res) {
    try {
      const vehicle = await VehicleModel.findByIdAndDelete(req.params.id);
      if (!vehicle)
        return res
          .status(404)
          .json({ success: false, message: "Vehicle not found" });
      return res
        .status(200)
        .json({ success: true, message: "Vehicle deleted successfully" });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/vehicles/{id}/toggle-availability:
   *   patch:
   *     summary: Toggle vehicle availability status
   *     tags: [Admin - Vehicles]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: Vehicle availability toggled }
   *       404: { description: Vehicle not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async toggleVehicleAvailability(req, res) {
    try {
      const vehicle = await VehicleModel.findById(req.params.id);
      if (!vehicle)
        return res
          .status(404)
          .json({ success: false, message: "Vehicle not found" });
      vehicle.isAvailable = !vehicle.isAvailable;
      await vehicle.save();
      return res
        .status(200)
        .json({
          success: true,
          message: `Vehicle marked as ${vehicle.isAvailable ? "Available" : "Unavailable"}`,
          data: { isAvailable: vehicle.isAvailable },
        });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Bookings Management ──────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/bookings:
   *   get:
   *     summary: Get all bookings
   *     tags: [Admin - Bookings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: status
   *         schema: { type: string, enum: [confirmed, cancelled, completed] }
   *     responses:
   *       200: { description: All bookings with user and vehicle info }
   */
  async getAllBookings(req, res) {
    try {
      const match = {};
      if (req.query.status) match.status = req.query.status;

      const bookings = await BookingModel.aggregate([
        { $match: match },
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "vehicles",
            localField: "vehicleId",
            foreignField: "_id",
            as: "vehicle",
          },
        },
        { $unwind: { path: "$vehicle", preserveNullAndEmptyArrays: true } },
        { $sort: { bookedAt: -1 } },
        {
          $project: {
            _id: 1,
            startDate: 1,
            endDate: 1,
            totalAmount: 1,
            status: 1,
            bookedAt: 1,
            "user._id": 1,
            "user.userName": 1,
            "user.email": 1,
            "user.licenseNumber": 1,
            "vehicle._id": 1,
            "vehicle.make": 1,
            "vehicle.model": 1,
            "vehicle.type": 1,
            "vehicle.location": 1,
          },
        },
      ]);
      return res
        .status(200)
        .json({ success: true, count: bookings.length, data: bookings });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/bookings/{id}/status:
   *   patch:
   *     summary: Update booking status
   *     tags: [Admin - Bookings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [status]
   *             properties:
   *               status: { type: string, enum: [confirmed, cancelled, completed] }
   *     responses:
   *       200: { description: Booking status updated }
   *       400: { description: Invalid status }
   *       404: { description: Booking not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async updateBookingStatus(req, res) {
    try {
      const { status } = req.body;
      if (!["confirmed", "cancelled", "completed"].includes(status)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid status" });
      }
      const booking = await BookingModel.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true },
      );
      if (!booking)
        return res
          .status(404)
          .json({ success: false, message: "Booking not found" });

      if (status === "cancelled" || status === "completed") {
        await AvailabilityModel.updateMany(
          { bookingId: booking._id },
          { isBooked: false, bookingId: null },
        );
      }
      return res
        .status(200)
        .json({
          success: true,
          message: "Booking status updated",
          data: booking,
        });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Maintenance Logs ─────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/maintenance:
   *   post:
   *     summary: Add a maintenance log
   *     tags: [Admin - Maintenance]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [vehicleId, description, performedOn, performedBy]
   *             properties:
   *               vehicleId: { type: string }
   *               description: { type: string }
   *               performedOn: { type: string, format: date }
   *               performedBy: { type: string }
   *     responses:
   *       201: { description: Maintenance log added }
   */
  async addMaintenanceLog(req, res) {
    try {
      const { vehicleId, description, performedOn, performedBy } = req.body;
      const vehicle = await VehicleModel.findById(vehicleId);
      if (!vehicle)
        return res
          .status(404)
          .json({ success: false, message: "Vehicle not found" });

      const log = await MaintenanceLogModel.create({
        vehicleId: new mongoose.Types.ObjectId(vehicleId),
        description,
        performedOn,
        performedBy,
      });

      // Mark vehicle unavailable during maintenance
      await VehicleModel.findByIdAndUpdate(vehicleId, { isAvailable: false });

      return res
        .status(201)
        .json({ success: true, message: "Maintenance log added", data: log });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/maintenance:
   *   get:
   *     summary: Get all maintenance logs
   *     tags: [Admin - Maintenance]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: vehicleId
   *         schema: { type: string }
   *         description: Filter by vehicle ID
   *     responses:
   *       200: { description: Maintenance logs list }
   *       400: { description: Invalid vehicleId }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async getMaintenanceLogs(req, res) {
    try {
      const match = {};
      if (req.query.vehicleId) {
        if (!mongoose.Types.ObjectId.isValid(req.query.vehicleId)) {
          return res.status(400).json({ success: false, message: "Invalid vehicleId" });
        }
        match.vehicleId = new mongoose.Types.ObjectId(req.query.vehicleId);
      }

      const logs = await MaintenanceLogModel.aggregate([
        { $match: match },
        {
          $lookup: {
            from: "vehicles",
            localField: "vehicleId",
            foreignField: "_id",
            as: "vehicle",
          },
        },
        { $unwind: { path: "$vehicle", preserveNullAndEmptyArrays: true } },
        { $sort: { performedOn: -1 } },
        {
          $project: {
            _id: 1,
            description: 1,
            performedOn: 1,
            performedBy: 1,
            createdAt: 1,
            "vehicle._id": 1,
            "vehicle.make": 1,
            "vehicle.model": 1,
            "vehicle.type": 1,
          },
        },
      ]);
      return res
        .status(200)
        .json({ success: true, count: logs.length, data: logs });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/maintenance/{id}:
   *   delete:
   *     summary: Delete maintenance log
   *     tags: [Admin - Maintenance]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: Maintenance log deleted }
   *       404: { description: Log not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async deleteMaintenanceLog(req, res) {
    try {
      const log = await MaintenanceLogModel.findByIdAndDelete(req.params.id);
      if (!log)
        return res
          .status(404)
          .json({ success: false, message: "Log not found" });
      return res
        .status(200)
        .json({ success: true, message: "Maintenance log deleted" });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Pricing Rules ────────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/pricing-rules:
   *   post:
   *     summary: Add a pricing rule
   *     tags: [Admin - Pricing]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [vehicleType, season, fromDate, toDate, multiplier]
   *             properties:
   *               vehicleType: { type: string }
   *               season: { type: string }
   *               fromDate: { type: string, format: date }
   *               toDate: { type: string, format: date }
   *               multiplier: { type: number }
   *     responses:
   *       201: { description: Pricing rule created }
   */
  async addPricingRule(req, res) {
    try {
      const rule = await PricingRuleModel.create(req.body);
      return res
        .status(201)
        .json({ success: true, message: "Pricing rule added", data: rule });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/pricing-rules:
   *   get:
   *     summary: Get all pricing rules
   *     tags: [Admin - Pricing]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200: { description: Pricing rules list }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async getAllPricingRules(req, res) {
    try {
      const rules = await PricingRuleModel.aggregate([
        { $sort: { fromDate: 1 } },
      ]);
      return res
        .status(200)
        .json({ success: true, count: rules.length, data: rules });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/pricing-rules/{id}:
   *   put:
   *     summary: Update pricing rule
   *     tags: [Admin - Pricing]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               vehicleType: { type: string }
   *               multiplier: { type: number }
   *     responses:
   *       200: { description: Pricing rule updated }
   *       404: { description: Pricing rule not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async updatePricingRule(req, res) {
    try {
      const rule = await PricingRuleModel.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true },
      );
      if (!rule)
        return res
          .status(404)
          .json({ success: false, message: "Pricing rule not found" });
      return res
        .status(200)
        .json({ success: true, message: "Pricing rule updated", data: rule });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * @swagger
   * /api/v1/admin/pricing-rules/{id}:
   *   delete:
   *     summary: Delete pricing rule
   *     tags: [Admin - Pricing]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: Pricing rule deleted }
   *       404: { description: Pricing rule not found }
   *       401: { description: Unauthorized }
   *       500: { description: Server error }
   */
  async deletePricingRule(req, res) {
    try {
      const rule = await PricingRuleModel.findByIdAndDelete(req.params.id);
      if (!rule)
        return res
          .status(404)
          .json({ success: false, message: "Pricing rule not found" });
      return res
        .status(200)
        .json({ success: true, message: "Pricing rule deleted" });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Revenue Analytics ────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/analytics/revenue:
   *   get:
   *     summary: Get monthly revenue analytics
   *     tags: [Admin - Analytics]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200: { description: Revenue by month }
   */
  async getRevenueAnalytics(req, res) {
    try {
      const monthly = await BookingModel.aggregate([
        { $match: { status: { $in: ["confirmed", "completed"] } } },
        {
          $group: {
            _id: {
              year: { $year: "$bookedAt" },
              month: { $month: "$bookedAt" },
            },
            revenue: { $sum: "$totalAmount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]);

      const byVehicleType = await BookingModel.aggregate([
        { $match: { status: { $in: ["confirmed", "completed"] } } },
        {
          $lookup: {
            from: "vehicles",
            localField: "vehicleId",
            foreignField: "_id",
            as: "vehicle",
          },
        },
        { $unwind: "$vehicle" },
        {
          $group: {
            _id: "$vehicle.type",
            revenue: { $sum: "$totalAmount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { revenue: -1 } },
      ]);

      return res
        .status(200)
        .json({ success: true, data: { monthly, byVehicleType } });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Seed Test Vehicles (Development Only) ──────────────────────────────
  async seedTestVehicles(req, res) {
    try {
      if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({ success: false, message: 'Not available in production' });
      }

      // Remove existing test vehicles by unique marker (make names used here)
      await VehicleModel.deleteMany({ make: { $in: ['Toyota', 'Hyundai', 'Mahindra'] } });

      const vehicles = [
        {
          make: 'Toyota',
          model: 'Fortuner',
          type: 'SUV',
          year: 2021,
          vehicleImage: 'https://via.placeholder.com/600x400?text=Fortuner',
          fuelType: 'Diesel',
          seatingCapacity: 7,
          location: 'New York',
          isAvailable: true,
          dailyRate: 3500,
        },
        {
          make: 'Hyundai',
          model: 'Creta',
          type: 'SUV',
          year: 2020,
          vehicleImage: 'https://via.placeholder.com/600x400?text=Creta',
          fuelType: 'Petrol',
          seatingCapacity: 5,
          location: 'New York',
          isAvailable: true,
          dailyRate: 1800,
        },
        {
          make: 'Mahindra',
          model: 'Thar',
          type: 'Hatchback',
          year: 2022,
          vehicleImage: 'https://via.placeholder.com/600x400?text=Thar',
          fuelType: 'Petrol',
          seatingCapacity: 4,
          location: 'New York',
          isAvailable: false,
          dailyRate: 2200,
        },
      ];

      await VehicleModel.insertMany(vehicles);
      return res.status(201).json({ success: true, message: 'Seeded test vehicles' });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Seed Test Admin (Development Only) ────────────────────────────────────
  /**
   * @swagger
   * /api/v1/admin/seed-test-admin:
   *   post:
   *     summary: Create a test admin for development (DEVELOPMENT ONLY)
   *     tags: [Admin - Development]
   *     responses:
   *       201: { description: Test admin created }
   *       409: { description: Test admin already exists }
   */
  async seedTestAdmin(req, res) {
    try {
      // Only allow in development
      if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({ success: false, message: "This endpoint is not available in production" });
      }

      const testEmail = 'admin@carrental.com';
      const existing = await AdminModel.findOne({ email: testEmail });
      if (existing) {
        return res.status(409).json({ success: false, message: "Test admin already exists" });
      }

      const hashedPassword = await bcrypt.hash('admin123', 10);
      const testAdmin = await AdminModel.create({
        adminName: 'Test Admin',
        email: testEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'admin',
      });

      const accessToken = signAccessToken({
        adminId: testAdmin._id,
        adminName: testAdmin.adminName,
        role: testAdmin.role,
      });
      const refreshToken = signRefreshToken({ adminId: testAdmin._id });
      testAdmin.refreshToken = refreshToken;
      await testAdmin.save();

      return res.status(201).json({
        success: true,
        message: 'Test admin created successfully',
        data: {
          adminId: testAdmin._id,
          adminName: testAdmin.adminName,
          email: testAdmin.email,
          role: testAdmin.role,
        },
        tokens: { accessToken, refreshToken },
        credentials: {
          email: testEmail,
          password: 'admin123',
        },
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = new AdminController();
