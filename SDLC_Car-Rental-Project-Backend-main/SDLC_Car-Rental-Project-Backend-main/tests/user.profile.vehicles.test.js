const request = require("supertest");
const app = require("../app");
const UserModel = require("../app/models/users");
const VehicleModel = require("../app/models/vehicles");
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

let userToken;

beforeEach(async () => {
  const hashed = await bcrypt.hash("user123", 10);
  await UserModel.create({
    userName: "Test Customer",
    email: "customer@test.com",
    password: hashed,
    isEmailVerified: true,
    isLicenseVerified: false,
    isActive: "Active",
  });
  const loginRes = await request(app).post("/api/v1/user/login").send({ email: "customer@test.com", password: "user123" });
  userToken = loginRes.body.tokens.accessToken;

  // Add some vehicles
  await VehicleModel.insertMany([
    { make: "Toyota", model: "Innova", type: "SUV", year: 2022, vehicleImage: "img1.jpg", fuelType: "Petrol", seatingCapacity: 7, location: "Kolkata", dailyRate: 2500, isAvailable: true },
    { make: "Honda", model: "City", type: "Sedan", year: 2021, vehicleImage: "img2.jpg", fuelType: "Diesel", seatingCapacity: 5, location: "Mumbai", dailyRate: 1500, isAvailable: true },
    { make: "Hyundai", model: "i20", type: "Hatchback", year: 2020, vehicleImage: "img3.jpg", fuelType: "Petrol", seatingCapacity: 5, location: "Kolkata", dailyRate: 900, isAvailable: false },
  ]);
});

describe("User Profile & Vehicles API", () => {
  describe("GET /api/v1/user/profile", () => {
    it("should return user profile", async () => {
      const res = await request(app).get("/api/v1/user/profile").set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.email).toBe("customer@test.com");
      expect(res.body.data.password).toBeUndefined();
    });

    it("should return 401 without token", async () => {
      const res = await request(app).get("/api/v1/user/profile");
      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/v1/user/vehicles", () => {
    it("should return only available vehicles", async () => {
      const res = await request(app).get("/api/v1/user/vehicles").set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.every(v => v.isAvailable === true)).toBe(true);
      expect(res.body.count).toBe(2);
    });

    it("should filter by type", async () => {
      const res = await request(app).get("/api/v1/user/vehicles?type=SUV").set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.every(v => v.type === "SUV")).toBe(true);
    });

    it("should filter by location (case insensitive)", async () => {
      const res = await request(app).get("/api/v1/user/vehicles?location=kolkata").set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.every(v => v.location.toLowerCase().includes("kolkata"))).toBe(true);
    });

    it("should filter by minRate and maxRate", async () => {
      const res = await request(app).get("/api/v1/user/vehicles?minRate=1000&maxRate=2000").set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.every(v => v.dailyRate >= 1000 && v.dailyRate <= 2000)).toBe(true);
    });

    it("should return 401 without token", async () => {
      const res = await request(app).get("/api/v1/user/vehicles");
      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/v1/user/vehicles/:id", () => {
    it("should return a specific vehicle by ID", async () => {
      const vehicle = await VehicleModel.findOne({ model: "Innova" });
      const res = await request(app).get(`/api/v1/user/vehicles/${vehicle._id}`).set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.model).toBe("Innova");
    });

    it("should return 404 for unknown vehicle ID", async () => {
      const res = await request(app).get("/api/v1/user/vehicles/64f0000000000000000000aa").set("Authorization", `Bearer ${userToken}`);
      expect(res.statusCode).toBe(404);
    });
  });
});
