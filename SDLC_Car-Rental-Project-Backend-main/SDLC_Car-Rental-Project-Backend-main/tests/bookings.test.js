const request = require("supertest");
const app = require("../app");
const AdminModel = require("../app/models/admin");
const UserModel = require("../app/models/users");
const VehicleModel = require("../app/models/vehicles");
const BookingModel = require("../app/models/bookings");
const AvailabilityModel = require("../app/models/availability");
const bcrypt = require("bcryptjs");

require("./setup");

jest.mock("../app/utils/sendEmail", () => ({
  sendOtpEmail: jest.fn().mockResolvedValue({ success: true }),
  sendBookingConfirmationEmail: jest.fn().mockResolvedValue({ success: true }),
}));

jest.mock("../app/utils/CloudinaryStorage", () => {
  const multer = require("multer");
  return multer({ storage: multer.memoryStorage() });
});

let userToken, adminToken, vehicleId, userId;

const setupData = async () => {
  // Admin
  const ahashed = await bcrypt.hash("admin123", 10);
  await AdminModel.create({ adminName: "Admin", email: "admin@test.com", password: ahashed, phone: "9876543210" });
  const adminLogin = await request(app).post("/api/v1/admin/login").send({ email: "admin@test.com", password: "admin123" });
  adminToken = adminLogin.body.tokens.accessToken;

  // User (verified + license verified)
  const uhashed = await bcrypt.hash("user123", 10);
  const user = await UserModel.create({
    userName: "Test User",
    email: "user@test.com",
    password: uhashed,
    isEmailVerified: true,
    isLicenseVerified: true,
    licenseNumber: "WB123456",
  });
  userId = user._id;
  const userLogin = await request(app).post("/api/v1/user/login").send({ email: "user@test.com", password: "user123" });
  userToken = userLogin.body.tokens.accessToken;

  // Vehicle
  const vehicle = await VehicleModel.create({
    make: "Honda",
    model: "City",
    type: "Sedan",
    year: 2022,
    vehicleImage: "http://mock.img/car.jpg",
    fuelType: "Petrol",
    seatingCapacity: 5,
    location: "Kolkata",
    dailyRate: 1500,
    isAvailable: true,
  });
  vehicleId = vehicle._id.toString();
};

describe("Booking API", () => {
  beforeEach(setupData);

  describe("POST /api/v1/user/bookings", () => {
    it("should create a booking successfully", async () => {
      const res = await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-01-10", endDate: "2027-01-13" });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalAmount).toBe(4500); // 3 days × 1500
    });

    it("should block booking if license not verified", async () => {
      await UserModel.findByIdAndUpdate(userId, { isLicenseVerified: false });
      const loginRes = await request(app).post("/api/v1/user/login").send({ email: "user@test.com", password: "user123" });
      const token = loginRes.body.tokens.accessToken;
      const res = await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${token}`)
        .send({ vehicleId, startDate: "2027-02-10", endDate: "2027-02-12" });
      expect(res.statusCode).toBe(403);
    });

    it("should prevent double booking on same dates", async () => {
      await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-03-10", endDate: "2027-03-12" });
      const res = await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-03-10", endDate: "2027-03-12" });
      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/already booked/i);
    });

    it("should return 422 for missing vehicleId", async () => {
      const res = await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ startDate: "2027-04-10", endDate: "2027-04-12" });
      expect(res.statusCode).toBe(422);
    });

    it("should return 422 if endDate before startDate", async () => {
      const res = await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-05-15", endDate: "2027-05-10" });
      expect(res.statusCode).toBe(422);
    });

    it("should return 401 without token", async () => {
      const res = await request(app).post("/api/v1/user/bookings").send({ vehicleId, startDate: "2027-06-01", endDate: "2027-06-03" });
      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/v1/user/bookings", () => {
    it("should return user bookings list", async () => {
      await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-07-01", endDate: "2027-07-03" });
      const res = await request(app).get("/api/v1/user/bookings").set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
    });
  });

  describe("PATCH /api/v1/user/bookings/:id/cancel", () => {
    it("should cancel a confirmed booking", async () => {
      const bRes = await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-08-01", endDate: "2027-08-03" });
      const bookingId = bRes.body.data._id;
      const res = await request(app)
        .patch(`/api/v1/user/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.status).toBe("cancelled");
    });

    it("should not cancel an already cancelled booking", async () => {
      const bRes = await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-09-01", endDate: "2027-09-03" });
      const bookingId = bRes.body.data._id;
      await request(app).patch(`/api/v1/user/bookings/${bookingId}/cancel`).set("Authorization", `Bearer ${userToken}`);
      const res = await request(app).patch(`/api/v1/user/bookings/${bookingId}/cancel`).set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(400);
    });

    it("should return 404 for booking not owned by user", async () => {
      const res = await request(app)
        .patch("/api/v1/user/bookings/64f0000000000000000000aa/cancel")
        .set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(404);
    });
  });

  describe("GET /api/v1/admin/bookings", () => {
    it("should return all bookings for admin", async () => {
      await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-10-01", endDate: "2027-10-03" });
      const res = await request(app).get("/api/v1/admin/bookings").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBeGreaterThanOrEqual(1);
    });

    it("should filter bookings by status", async () => {
      const res = await request(app).get("/api/v1/admin/bookings?status=confirmed").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
    });

    it("should return 401 without admin token", async () => {
      const res = await request(app).get("/api/v1/admin/bookings");
      expect(res.statusCode).toBe(401);
    });
  });

  describe("PATCH /api/v1/admin/bookings/:id/status", () => {
    it("should update booking status to completed", async () => {
      const bRes = await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-11-01", endDate: "2027-11-03" });
      const bookingId = bRes.body.data._id;
      const res = await request(app)
        .patch(`/api/v1/admin/bookings/${bookingId}/status`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ status: "completed" });
      expect(res.statusCode).toBe(200);
      expect(res.body.data.status).toBe("completed");
    });

    it("should return 400 for invalid status", async () => {
      const bRes = await request(app)
        .post("/api/v1/user/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ vehicleId, startDate: "2027-12-01", endDate: "2027-12-03" });
      const bookingId = bRes.body.data._id;
      const res = await request(app)
        .patch(`/api/v1/admin/bookings/${bookingId}/status`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ status: "pending" });
      expect(res.statusCode).toBe(400);
    });
  });
});
