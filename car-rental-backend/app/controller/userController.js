const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const UserModel = require("../models/users");
const OtpModel = require("../models/otpModel");
const BookingModel = require("../models/bookings");
const VehicleModel = require("../models/vehicles");
const AvailabilityModel = require("../models/availability");

const { sendOtpEmail, sendBookingConfirmationEmail } = require("../utils/sendEmail");
const { generateOtp } = require("../utils/generateOtp");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/tokenUtils");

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
        isEmailVerified: false,
      });

      // Generate and send OTP
      const otp = generateOtp();
      const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES) || 10) * 60 * 1000);
      await OtpModel.deleteMany({ email: user.email }); // clear old OTPs
      await OtpModel.create({ email: user.email, otp, expiresAt });
      await sendOtpEmail(user.email, otp);

      return res.status(201).json({
        success: true,
        message: "Registered successfully. OTP sent to email. Verify to login.",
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
      if (!user.isEmailVerified) {
        return res.status(403).json({ success: false, message: "Please verify your email before logging in." });
      }
      if (user.isActive !== "Active") {
        return res.status(403).json({ success: false, message: "Account is inactive. Contact support." });
      }
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }

      const accessToken = signAccessToken({
        userId: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role,
      });
      const refreshToken = signRefreshToken({ userId: user._id });
      user.refreshToken = refreshToken;
      await user.save();

      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: { userId: user._id, userName: user.userName, email: user.email, role: user.role },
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
      const decoded = verifyRefreshToken(refreshToken);
      const user = await UserModel.findById(decoded.userId);
      if (!user || user.refreshToken !== refreshToken) {
        return res.status(401).json({ success: false, message: "Invalid refresh token" });
      }
      const accessToken = signAccessToken({
        userId: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role,
      });
      return res.status(200).json({ success: true, accessToken });
    } catch (err) {
      return res.status(err.statusCode || 401).json({
        success: false,
        message: err.statusCode === 500 ? "Authentication is not configured" : "Invalid or expired refresh token",
      });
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
        { licenseFile: req.file.path, licenseNumber, isLicenseVerified: false },
        { new: true, select: "-password -refreshToken" }
      );
      return res.status(200).json({ success: true, message: "License uploaded. Pending admin verification.", data: updated });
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

      // By default only show available vehicles. Allow an opt-in `includeAll=true` in non-production
      const includeAllFlag = includeAll === 'true' || includeAll === '1' || includeAll === true;
      const matchStage = {};
      if (process.env.NODE_ENV === 'production' || !includeAllFlag) {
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
      const result = await VehicleModel.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(req.params.id) } },
      ]);
      if (!result.length) return res.status(404).json({ success: false, message: "Vehicle not found" });
      return res.status(200).json({ success: true, data: result[0] });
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

      // Check vehicle availability using aggregation
      const vehicle = await VehicleModel.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(vehicleId), isAvailable: true } },
      ]);
      if (!vehicle.length) return res.status(400).json({ success: false, message: "Vehicle not available" });

      // Check for date conflicts
      const conflict = await AvailabilityModel.aggregate([
        {
          $match: {
            vehicleId: new mongoose.Types.ObjectId(vehicleId),
            isBooked: true,
            date: { $gte: start, $lte: end },
          },
        },
        { $count: "total" },
      ]);
      if (conflict.length && conflict[0].total > 0) {
        return res.status(400).json({ success: false, message: "Vehicle already booked for selected dates" });
      }

      // Calculate total using pricing rules (aggregation check)
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      const dailyRate = vehicle[0].dailyRate;
      const totalAmount = days * dailyRate;

      // Create booking
      const booking = await BookingModel.create({
        userId: new mongoose.Types.ObjectId(req.user.userId),
        vehicleId: new mongoose.Types.ObjectId(vehicleId),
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
          vehicleId: new mongoose.Types.ObjectId(vehicleId),
          date: new Date(current),
          isBooked: true,
          bookingId: booking._id,
        });
        current.setDate(current.getDate() + 1);
      }
      await AvailabilityModel.insertMany(dateEntries, { ordered: false }).catch(() => {});

      // Send confirmation email
      await sendBookingConfirmationEmail(user.email, {
        userName: user.userName,
        vehicleName: `${vehicle[0].make} ${vehicle[0].model}`,
        startDate,
        endDate,
        totalAmount,
        bookingId: booking._id,
      });

      return res.status(201).json({ success: true, message: "Booking confirmed!", data: booking });
    } catch (err) {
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

  // ─── Seed Test User (Development Only) ─────────────────────────────────────
  /**
   * @swagger
   * /api/v1/user/seed-test-user:
   *   post:
   *     summary: Create a test user for development (DEVELOPMENT ONLY)
   *     tags: [User - Development]
   *     responses:
   *       201: { description: Test user created }
   *       409: { description: Test user already exists }
   */
  async seedTestUser(req, res) {
    try {
      // Only allow in development
      if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({ success: false, message: "This endpoint is not available in production" });
      }

      const testEmail = 'testuser@example.com';
      const existing = await UserModel.findOne({ email: testEmail });
      if (existing) {
        return res.status(409).json({ success: false, message: "Test user already exists" });
      }

      const hashedPassword = await bcrypt.hash('password123', 10);
      const testUser = await UserModel.create({
        userName: 'Test User',
        email: testEmail,
        password: hashedPassword,
        licenseNumber: 'DL1234567890',
        isEmailVerified: true, // Skip OTP for test user
        isActive: 'Active',
        role: 'customer',
      });

      const accessToken = signAccessToken({
        userId: testUser._id,
        userName: testUser.userName,
        role: testUser.role,
      });
      const refreshToken = signRefreshToken({ userId: testUser._id });
      testUser.refreshToken = refreshToken;
      await testUser.save();

      return res.status(201).json({
        success: true,
        message: 'Test user created successfully',
        data: {
          userId: testUser._id,
          userName: testUser.userName,
          email: testUser.email,
          role: testUser.role,
        },
        tokens: { accessToken, refreshToken },
        credentials: {
          email: testEmail,
          password: 'password123',
        },
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = new UserController();
