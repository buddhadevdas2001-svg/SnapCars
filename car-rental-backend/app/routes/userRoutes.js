const express = require("express");

const userController = require("../controller/userController");
const userAuthCheck = require("../middleware/userAuthCheck");
const upload = require("../utils/CloudinaryStorage");
const { validate, userRegisterSchema, userLoginSchema, verifyOtpSchema, resendOtpSchema, bookingCreateSchema } = require("../utils/joiSchemaValidation");

const router = express.Router();

// ─── Auth Routes ──────────────────────────────────────────────────────────────
router.post("/register", validate(userRegisterSchema), userController.userRegister);
router.post("/verify-otp", validate(verifyOtpSchema), userController.verifyOtp);
router.post("/resend-otp", validate(resendOtpSchema), userController.resendOtp);
router.post("/login", validate(userLoginSchema), userController.userLogin);
router.post("/refresh-token", userController.refreshToken);
router.post("/seed-test-user", userController.seedTestUser); // Development endpoint

// ─── Protected Routes ─────────────────────────────────────────────────────────
router.get("/profile", userAuthCheck, userController.getProfile);
router.post("/upload-license", userAuthCheck, upload.single("licenseFile"), userController.uploadLicense);

// ─── Vehicles (read) ──────────────────────────────────────────────────────────
// Public: allow browsing and viewing vehicle details without authentication
router.get("/vehicles", userController.browseVehicles);
router.get("/vehicles/:id", userController.getVehicleById);

// ─── Bookings ─────────────────────────────────────────────────────────────────
router.post("/bookings", userAuthCheck, validate(bookingCreateSchema), userController.createBooking);
router.get("/bookings", userAuthCheck, userController.getMyBookings);
router.patch("/bookings/:id/cancel", userAuthCheck, userController.cancelBooking);

module.exports = router;
