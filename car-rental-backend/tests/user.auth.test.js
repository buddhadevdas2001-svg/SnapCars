const request = require("supertest");
const app = require("../app");
const UserModel = require("../app/models/users");
const OtpModel = require("../app/models/otpModel");
const bcrypt = require("bcryptjs");

require("./setup");

// Mock email so tests don't actually send emails
jest.mock("../app/utils/sendEmail", () => ({
  sendOtpEmail: jest.fn().mockResolvedValue({ success: true }),
  sendBookingConfirmationEmail: jest.fn().mockResolvedValue({ success: true }),
}));

describe("User Auth API", () => {
  const userData = {
    userName: "Test User",
    email: "testuser@example.com",
    password: "password123",
    licenseNumber: "WB123456",
  };

  // ─── Register ─────────────────────────────────────────────────────────────
  describe("POST /api/v1/user/register", () => {
    it("should register a new user and return 201", async () => {
      const res = await request(app).post("/api/v1/user/register").send(userData);
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/OTP sent/i);
      expect(res.body.data.email).toBe(userData.email);
    });

    it("should return 409 if email already exists", async () => {
      await request(app).post("/api/v1/user/register").send(userData);
      const res = await request(app).post("/api/v1/user/register").send(userData);
      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it("should return 422 if required fields missing", async () => {
      const res = await request(app).post("/api/v1/user/register").send({ email: "x@x.com" });
      expect(res.statusCode).toBe(422);
    });

    it("should return 422 if email is invalid", async () => {
      const res = await request(app).post("/api/v1/user/register").send({ ...userData, email: "notanemail" });
      expect(res.statusCode).toBe(422);
    });

    it("should return 422 if password too short", async () => {
      const res = await request(app).post("/api/v1/user/register").send({ ...userData, password: "123" });
      expect(res.statusCode).toBe(422);
    });
  });

  // ─── Verify OTP ───────────────────────────────────────────────────────────
  describe("POST /api/v1/user/verify-otp", () => {
    beforeEach(async () => {
      await request(app).post("/api/v1/user/register").send(userData);
    });

    it("should verify OTP and return 200", async () => {
      const otpRecord = await OtpModel.findOne({ email: userData.email });
      const res = await request(app).post("/api/v1/user/verify-otp").send({ email: userData.email, otp: otpRecord.otp });
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 400 for wrong OTP", async () => {
      const res = await request(app).post("/api/v1/user/verify-otp").send({ email: userData.email, otp: "000000" });
      expect(res.statusCode).toBe(400);
    });

    it("should return 400 for expired OTP", async () => {
      await OtpModel.updateOne({ email: userData.email }, { expiresAt: new Date(Date.now() - 1000) });
      const otpRecord = await OtpModel.findOne({ email: userData.email });
      const res = await request(app).post("/api/v1/user/verify-otp").send({ email: userData.email, otp: otpRecord.otp });
      expect(res.statusCode).toBe(400);
    });

    it("should return 422 if OTP not 6 digits", async () => {
      const res = await request(app).post("/api/v1/user/verify-otp").send({ email: userData.email, otp: "123" });
      expect(res.statusCode).toBe(422);
    });
  });

  // ─── Resend OTP ───────────────────────────────────────────────────────────
  describe("POST /api/v1/user/resend-otp", () => {
    it("should resend OTP to registered unverified user", async () => {
      await request(app).post("/api/v1/user/register").send(userData);
      const res = await request(app).post("/api/v1/user/resend-otp").send({ email: userData.email });
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 404 for unknown email", async () => {
      const res = await request(app).post("/api/v1/user/resend-otp").send({ email: "ghost@x.com" });
      expect(res.statusCode).toBe(404);
    });

    it("should return 400 if email already verified", async () => {
      await request(app).post("/api/v1/user/register").send(userData);
      const otp = await OtpModel.findOne({ email: userData.email });
      await request(app).post("/api/v1/user/verify-otp").send({ email: userData.email, otp: otp.otp });
      const res = await request(app).post("/api/v1/user/resend-otp").send({ email: userData.email });
      expect(res.statusCode).toBe(400);
    });
  });

  // ─── Login ────────────────────────────────────────────────────────────────
  describe("POST /api/v1/user/login", () => {
    beforeEach(async () => {
      // Create a verified user directly
      const hashed = await bcrypt.hash(userData.password, 10);
      await UserModel.create({ ...userData, password: hashed, isEmailVerified: true });
    });

    it("should login successfully and return tokens", async () => {
      const res = await request(app).post("/api/v1/user/login").send({ email: userData.email, password: userData.password });
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.tokens.accessToken).toBeDefined();
      expect(res.body.tokens.refreshToken).toBeDefined();
    });

    it("should return 403 if email not verified", async () => {
      await UserModel.findOneAndUpdate({ email: userData.email }, { isEmailVerified: false });
      const res = await request(app).post("/api/v1/user/login").send({ email: userData.email, password: userData.password });
      expect(res.statusCode).toBe(403);
    });

    it("should return 401 for wrong password", async () => {
      const res = await request(app).post("/api/v1/user/login").send({ email: userData.email, password: "wrongpass" });
      expect(res.statusCode).toBe(401);
    });

    it("should return 401 for unknown email", async () => {
      const res = await request(app).post("/api/v1/user/login").send({ email: "nobody@x.com", password: "pass" });
      expect(res.statusCode).toBe(401);
    });

    it("should return 403 if account inactive", async () => {
      await UserModel.findOneAndUpdate({ email: userData.email }, { isActive: "Inactive" });
      const res = await request(app).post("/api/v1/user/login").send({ email: userData.email, password: userData.password });
      expect(res.statusCode).toBe(403);
    });
  });

  // ─── Refresh Token ────────────────────────────────────────────────────────
  describe("POST /api/v1/user/refresh-token", () => {
    it("should return a new access token", async () => {
      const hashed = await bcrypt.hash(userData.password, 10);
      await UserModel.create({ ...userData, password: hashed, isEmailVerified: true });
      const loginRes = await request(app).post("/api/v1/user/login").send({ email: userData.email, password: userData.password });
      const { refreshToken } = loginRes.body.tokens;
      const res = await request(app).post("/api/v1/user/refresh-token").send({ refreshToken });
      expect(res.statusCode).toBe(200);
      expect(res.body.accessToken).toBeDefined();
    });

    it("should return 401 for invalid refresh token", async () => {
      const res = await request(app).post("/api/v1/user/refresh-token").send({ refreshToken: "invalid" });
      expect(res.statusCode).toBe(401);
    });
  });
});
