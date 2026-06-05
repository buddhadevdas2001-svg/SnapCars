const request = require("supertest");
const app = require("../app");
const AdminModel = require("../app/models/admin");
const UserModel = require("../app/models/users");
const bcrypt = require("bcryptjs");

require("./setup");

let adminToken;

beforeEach(async () => {
  const hashed = await bcrypt.hash("admin123", 10);
  await AdminModel.create({ adminName: "Admin", email: "admin@test.com", password: hashed, phone: "9876543210" });
  const res = await request(app).post("/api/v1/admin/login").send({ email: "admin@test.com", password: "admin123" });
  adminToken = res.body.tokens.accessToken;

  // Create test customers
  const uhash = await bcrypt.hash("user123", 10);
  await UserModel.insertMany([
    { userName: "Alice", email: "alice@test.com", password: uhash, isEmailVerified: true, isActive: "Active" },
    { userName: "Bob", email: "bob@test.com", password: uhash, isEmailVerified: false, isActive: "Active", licenseFile: "license.png", licenseNumber: "MH123" },
  ]);
});

describe("Admin Users Management API", () => {
  describe("GET /api/v1/admin/users", () => {
    it("should return all customers", async () => {
      const res = await request(app).get("/api/v1/admin/users").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(2);
      expect(res.body.data.every(u => u.role === "customer")).toBe(true);
      expect(res.body.data.every(u => !u.password)).toBe(true);
    });

    it("should return 401 without auth", async () => {
      const res = await request(app).get("/api/v1/admin/users");
      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/v1/admin/users/:id", () => {
    it("should return a specific user", async () => {
      const user = await UserModel.findOne({ email: "alice@test.com" });
      const res = await request(app).get(`/api/v1/admin/users/${user._id}`).set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.userName).toBe("Alice");
    });

    it("should return 404 for unknown user", async () => {
      const res = await request(app).get("/api/v1/admin/users/64f0000000000000000000aa").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(404);
    });
  });

  describe("PATCH /api/v1/admin/users/:id/verify-license", () => {
    it("should verify user license", async () => {
      const user = await UserModel.findOne({ email: "bob@test.com" });
      const res = await request(app)
        .patch(`/api/v1/admin/users/${user._id}/verify-license`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.isLicenseVerified).toBe(true);
    });

    it("should return 404 for unknown user", async () => {
      const res = await request(app)
        .patch("/api/v1/admin/users/64f0000000000000000000aa/verify-license")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(404);
    });
  });

  describe("PATCH /api/v1/admin/users/:id/toggle-status", () => {
    it("should deactivate an active user", async () => {
      const user = await UserModel.findOne({ email: "alice@test.com" });
      const res = await request(app)
        .patch(`/api/v1/admin/users/${user._id}/toggle-status`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.isActive).toBe("Inactive");
    });

    it("should activate an inactive user", async () => {
      const user = await UserModel.findOneAndUpdate({ email: "alice@test.com" }, { isActive: "Inactive" }, { new: true });
      const res = await request(app)
        .patch(`/api/v1/admin/users/${user._id}/toggle-status`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.isActive).toBe("Active");
    });
  });

  describe("GET /api/v1/admin/dashboard", () => {
    it("should return dashboard stats", async () => {
      const res = await request(app).get("/api/v1/admin/dashboard").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveProperty("totalUsers");
      expect(res.body.data).toHaveProperty("totalVehicles");
      expect(res.body.data).toHaveProperty("totalBookings");
      expect(res.body.data).toHaveProperty("totalRevenue");
    });

    it("should return 401 without token", async () => {
      const res = await request(app).get("/api/v1/admin/dashboard");
      expect(res.statusCode).toBe(401);
    });

    it("should return 403 if accessed with user token", async () => {
      const uhash = await bcrypt.hash("u123", 10);
      await UserModel.create({ userName: "U", email: "u@u.com", password: uhash, isEmailVerified: true });
      const loginRes = await request(app).post("/api/v1/user/login").send({ email: "u@u.com", password: "u123" });
      const uToken = loginRes.body.tokens.accessToken;
      const res = await request(app).get("/api/v1/admin/dashboard").set("Authorization", `Bearer ${uToken}`);
      expect(res.statusCode).toBe(403);
    });
  });

  describe("GET /api/v1/admin/analytics/revenue", () => {
    it("should return revenue analytics", async () => {
      const res = await request(app).get("/api/v1/admin/analytics/revenue").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveProperty("monthly");
      expect(res.body.data).toHaveProperty("byVehicleType");
    });
  });
});
