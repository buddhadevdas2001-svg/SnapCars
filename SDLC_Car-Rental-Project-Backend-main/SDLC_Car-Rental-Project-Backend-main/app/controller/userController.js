const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const UserModel = require("../models/users");
const OtpModel = require("../models/otpModel");
const BookingModel = require("../models/bookings");
const VehicleModel = require("../models/vehicles");
const AvailabilityModel = require("../models/availability");
const PricingRuleModel = require("../models/pricingRule");

const { sendOtpEmail, sendBookingConfirmationEmail } = require("../utils/sendEmail");
const { generateOtp } = require("../utils/generateOtp");

class UserController {
  // ─── Register ─────────────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/register:
   *   post:
   *     summary: Register a new customer
   *     tags: [User Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [userName, email, password]
   *             properties:
   *               userName: { type: string, example: "John Doe" }
   *               email: { type: string, example: "john@example.com" }
   *               password: { type: string, example: "secure123" }
   *               licenseNumber: { type: string, example: "WB123456" }
   *     responses:
   *       201: { description: User registered, OTP sent }
   *       409: { description: Email already exists }
   */
  async userRegister(req, res) {
    try {
      const { userName, email, password, licenseNumber } = req.body;
      const exists = await UserModel.findOne({ email: email.toLowerCase() });
      if (exists) {
        return res.status(409).json({ success: false, message: "Email already registered" });
      }
      const hashed = await bcrypt.hash(password, 10);
      const user = await UserModel.create({
        userName,
        email: email.toLowerCase(),
        password: hashed,
        licenseNumber: licenseNumber || null,
        isEmailVerified: true, // Auto-verify (OTP skipped)
        isLicenseVerified: true, // Auto-verify license for demo
        role: "customer",
        isActive: "Active",
      });

      return res.status(201).json({
        success: true,
        message: "Registered successfully. You can now login.",
        data: { userId: user._id, userName: user.userName, email: user.email },
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Verify OTP ───────────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/verify-otp:
   *   post:
   *     summary: Verify email with OTP
   *     tags: [User Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email, otp]
   *             properties:
   *               email: { type: string, example: "john@example.com" }
   *               otp: { type: string, example: "123456" }
   *     responses:
   *       200: { description: Email verified }
   *       400: { description: Invalid or expired OTP }
   */
  async verifyOtp(req, res) {
    try {
      const { email, otp } = req.body;
      const otpRecord = await OtpModel.findOne({
        email: email.toLowerCase(),
        isUsed: false,
      });
      if (!otpRecord) {
        return res.status(400).json({ success: false, message: "No active OTP found. Request a new one." });
      }
      if (otpRecord.expiresAt < new Date()) {
        await OtpModel.deleteOne({ _id: otpRecord._id });
        return res.status(400).json({ success: false, message: "OTP expired. Request a new one." });
      }
      if (otpRecord.otp !== otp) {
        return res.status(400).json({ success: false, message: "Invalid OTP." });
      }
      otpRecord.isUsed = true;
      await otpRecord.save();
      await UserModel.findOneAndUpdate({ email: email.toLowerCase() }, { isEmailVerified: true });
      return res.status(200).json({ success: true, message: "Email verified successfully. You can now login." });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Resend OTP ───────────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/resend-otp:
   *   post:
   *     summary: Resend OTP to email
   *     tags: [User Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email]
   *             properties:
   *               email: { type: string, example: "john@example.com" }
   *     responses:
   *       200: { description: OTP resent }
   *       400: { description: Email already verified }
   *       404: { description: User not found }
   */
  async resendOtp(req, res) {
    try {
      const { email } = req.body;
      const user = await UserModel.findOne({ email: email.toLowerCase() });
      if (!user) return res.status(404).json({ success: false, message: "User not found" });
      if (user.isEmailVerified) return res.status(400).json({ success: false, message: "Email already verified" });

      const otp = generateOtp();
      const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES) || 10) * 60 * 1000);
      await OtpModel.deleteMany({ email: user.email });
      await OtpModel.create({ email: user.email, otp, expiresAt });
      await sendOtpEmail(user.email, otp);

      return res.status(200).json({ success: true, message: "OTP resent to email." });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Login ────────────────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/login:
   *   post:
   *     summary: Customer login
   *     tags: [User Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email, password]
   *             properties:
   *               email: { type: string, example: "john@example.com" }
   *               password: { type: string, example: "secure123" }
   *     responses:
   *       200: { description: Login success with tokens }
   *       401: { description: Invalid credentials }
   *       403: { description: Email not verified }
   */
  async userLogin(req, res) {
    try {
      const { email, password } = req.body;
      const user = await UserModel.findOne({ email: email.toLowerCase() });
      if (!user || user.role !== "customer") {
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }
      // OTP verification skipped — users are auto-verified on register
      if (user.isActive !== "Active") {
        return res.status(403).json({ success: false, message: "Account is inactive. Contact support." });
      }
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }

      const accessToken = jwt.sign(
        { userId: user._id, userName: user.userName, email: user.email, role: user.role },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "7d" }
      );
      const refreshToken = jwt.sign(
        { userId: user._id },
        process.env.JWT_REFRESH_SECRET_KEY,
        { expiresIn: "7d" }
      );
      user.refreshToken = refreshToken;
      await user.save();

      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: { userId: user._id, userName: user.userName, email: user.email, role: user.role },
        tokens: { accessToken, refreshToken },
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Refresh Token ────────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/refresh-token:
   *   post:
   *     summary: Refresh access token
   *     tags: [User Auth]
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
   *       200: { description: New access token }
   *       401: { description: Invalid refresh token }
   */
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) return res.status(401).json({ success: false, message: "Refresh token required" });
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET_KEY);
      const user = await UserModel.findById(decoded.userId);
      if (!user || user.refreshToken !== refreshToken) {
        return res.status(401).json({ success: false, message: "Invalid refresh token" });
      }
      const accessToken = jwt.sign(
        { userId: user._id, userName: user.userName, email: user.email, role: user.role },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "15m" }
      );
      return res.status(200).json({ success: true, accessToken });
    } catch (err) {
      return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
    }
  }

  // ─── Get My Profile ───────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/profile:
   *   get:
   *     summary: Get logged-in user profile
   *     tags: [User]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200: { description: User profile }
   */
  async getProfile(req, res) {
    try {
      const result = await UserModel.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(req.user.userId) } },
        {
          $project: {
            password: 0,
            refreshToken: 0,
          },
        },
      ]);
      if (!result.length) return res.status(404).json({ success: false, message: "User not found" });
      return res.status(200).json({ success: true, data: result[0] });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Upload License ───────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/upload-license:
   *   post:
   *     summary: Upload driver's license
   *     tags: [User]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               licenseFile:
   *                 type: string
   *                 format: binary
   *               licenseNumber:
   *                 type: string
   *     responses:
   *       200: { description: License uploaded }
   */
  async uploadLicense(req, res) {
    try {
      if (!req.file) return res.status(400).json({ success: false, message: "License file required" });
      const { licenseNumber } = req.body;
      const updated = await UserModel.findByIdAndUpdate(
        req.user.userId,
        { licenseFile: req.file.path, licenseNumber, isLicenseVerified: true },
        { new: true, select: "-password -refreshToken" }
      );
      return res.status(200).json({ success: true, message: "License uploaded successfully.", data: updated });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Browse Vehicles ──────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/vehicles:
   *   get:
   *     summary: Browse available vehicles with filters
   *     tags: [User - Vehicles]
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
   *         name: fuelType
   *         schema: { type: string }
   *       - in: query
   *         name: minRate
   *         schema: { type: number }
   *       - in: query
   *         name: maxRate
   *         schema: { type: number }
   *       - in: query
   *         name: startDate
   *         schema: { type: string, format: date }
   *       - in: query
   *         name: endDate
   *         schema: { type: string, format: date }
   *     responses:
   *       200: { description: List of available vehicles }
   */
  async browseVehicles(req, res) {
    try {
      const { type, location, fuelType, minRate, maxRate, startDate, endDate, includeAll } = req.query;

      const matchStage = {};
      if (includeAll !== "true") {
        matchStage.isAvailable = true;
      }
      if (type) matchStage.type = type;
      if (location) matchStage.location = { $regex: location, $options: "i" };
      if (fuelType) matchStage.fuelType = fuelType;
      if (minRate || maxRate) {
        matchStage.dailyRate = {};
        if (minRate) matchStage.dailyRate.$gte = parseFloat(minRate);
        if (maxRate) matchStage.dailyRate.$lte = parseFloat(maxRate);
      }

      let bookedVehicleIds = [];
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const booked = await AvailabilityModel.aggregate([
          { $match: { date: { $gte: start, $lte: end }, isBooked: true } },
          { $group: { _id: "$vehicleId" } },
        ]);
        bookedVehicleIds = booked.map((b) => b._id);
      }

      if (bookedVehicleIds.length > 0) {
        matchStage._id = { $nin: bookedVehicleIds };
      }

      const vehicles = await VehicleModel.aggregate([
        { $match: matchStage },
        { $sort: { dailyRate: 1 } },
      ]);

      return res.status(200).json({ success: true, count: vehicles.length, data: vehicles });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Get Single Vehicle ───────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/vehicles/{id}:
   *   get:
   *     summary: Get vehicle detail by ID
   *     tags: [User - Vehicles]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: Vehicle detail }
   *       404: { description: Vehicle not found }
   */
  async getVehicleById(req, res) {
    try {
      const vehicle = await VehicleModel.findById(req.params.id);
      if (!vehicle) return res.status(404).json({ success: false, message: "Vehicle not found" });
      return res.status(200).json({ success: true, data: vehicle });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Create Booking ───────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/bookings:
   *   post:
   *     summary: Create a new booking
   *     tags: [User - Bookings]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [vehicleId, startDate, endDate]
   *             properties:
   *               vehicleId: { type: string }
   *               startDate: { type: string, format: date }
   *               endDate: { type: string, format: date }
   *     responses:
   *       201: { description: Booking created }
   *       400: { description: Vehicle not available or dates conflict }
   *       403: { description: License not verified }
   */
  async createBooking(req, res) {
    try {
      const { vehicleId, startDate, endDate } = req.body;

      // Check license
      const user = await UserModel.findById(req.user.userId);
      if (!user.isLicenseVerified) {
        return res.status(403).json({ success: false, message: "Your driving license must be verified by admin before booking." });
      }

      const start = new Date(startDate);
      const end = new Date(endDate);

      // Check vehicle availability
      const vehicle = await VehicleModel.findOne({ _id: vehicleId, isAvailable: true });
      if (!vehicle) {
        return res.status(400).json({ success: false, message: "Vehicle not available" });
      }

      // Check for date conflicts
      const conflict = await AvailabilityModel.findOne({
        vehicleId,
        isBooked: true,
        date: { $gte: start, $lte: end },
      });

      if (conflict) {
        return res.status(400).json({ success: false, message: "Vehicle already booked for selected dates" });
      }

      // Calculate total using pricing rules
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) || 1;
      let dailyRate = vehicle.dailyRate;
      
      // Fetch applicable pricing rules for the season/vehicle type
      const rules = await PricingRuleModel.find({
        vehicleType: vehicle.type,
        fromDate: { $lte: end },
        toDate: { $gte: start }
      });

      // Apply the maximum multiplier found for the overlapping dates
      let multiplier = 1;
      if (rules.length > 0) {
        multiplier = Math.max(...rules.map(r => r.multiplier));
      }
      
      const totalAmount = days * dailyRate * multiplier;

      // Create booking
      const booking = await BookingModel.create({
        userId: user._id,
        vehicleId: vehicle._id,
        startDate: start,
        endDate: end,
        totalAmount,
        status: "confirmed",
      });

      // Mark availability slots
      const dateEntries = [];
      const current = new Date(start);
      while (current <= end) {
        dateEntries.push({
          vehicleId: vehicle._id,
          date: new Date(current),
          isBooked: true,
          bookingId: booking._id,
        });
        current.setDate(current.getDate() + 1);
      }
      await AvailabilityModel.insertMany(dateEntries);

      // Send confirmation email asynchronously (does not block or fail booking if it errors)
      sendBookingConfirmationEmail(user.email, {
        userName: user.userName,
        vehicleName: `${vehicle.make} ${vehicle.model}`,
        startDate,
        endDate,
        totalAmount,
        bookingId: booking._id,
      }).catch(err => console.error("Email send error:", err.message));

      return res.status(201).json({ success: true, message: "Booking confirmed!", data: booking });
    } catch (err) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }
      session.endSession();
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Get My Bookings ──────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/bookings:
   *   get:
   *     summary: Get all bookings of current user
   *     tags: [User - Bookings]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200: { description: User bookings list }
   */
  async getMyBookings(req, res) {
    try {
      const bookings = await BookingModel.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(req.user.userId) } },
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
            vehicleId: 1,
            "vehicle._id": 1,
            "vehicle.make": 1,
            "vehicle.model": 1,
            "vehicle.type": 1,
            "vehicle.vehicleImage": 1,
            "vehicle.location": 1,
            "vehicle.dailyRate": 1,
          },
        },
      ]);
      return res.status(200).json({ success: true, count: bookings.length, data: bookings });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── Cancel Booking ───────────────────────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/bookings/{id}/cancel:
   *   patch:
   *     summary: Cancel a booking
   *     tags: [User - Bookings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: Booking cancelled }
   *       400: { description: Cannot cancel completed or already cancelled booking }
   *       404: { description: Booking not found }
   */
  async cancelBooking(req, res) {
    try {
      const booking = await BookingModel.findOne({
        _id: req.params.id,
        userId: req.user.userId,
      });
      if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
      if (booking.status !== "confirmed") {
        return res.status(400).json({ success: false, message: `Cannot cancel a ${booking.status} booking` });
      }
      booking.status = "cancelled";
      await booking.save();

      // Free availability slots
      await AvailabilityModel.updateMany(
        { bookingId: booking._id },
        { isBooked: false, bookingId: null }
      );

      return res.status(200).json({ success: true, message: "Booking cancelled successfully", data: booking });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = new UserController();
