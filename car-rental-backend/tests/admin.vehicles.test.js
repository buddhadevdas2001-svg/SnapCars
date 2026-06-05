const request = require("supertest");
const app = require("../app");
const AdminModel = require("../app/models/admin");
const VehicleModel = require("../app/models/vehicles");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

require("./setup");

// Mock cloudinary upload so no real upload happens in tests
jest.mock("../app/utils/CloudinaryStorage", () => {
  const multer = require("multer");
  const storage = multer.memoryStorage();
  return multer({ storage });
});

// Override vehicleImage after multer to set a mock URL
jest.mock("../app/controller/adminController", () => {
  const original = jest.requireActual("../app/controller/adminController");
  return original;
});

let adminToken;

const loginAdmin = async () => {
  const hashed = await bcrypt.hash("admin123", 10);
  await AdminModel.create({ adminName: "Admin", email: "admin@test.com", password: hashed, phone: "9876543210" });
  const res = await request(app).post("/api/v1/admin/login").send({ email: "admin@test.com", password: "admin123" });
  return res.body.tokens.accessToken;
};

const vehiclePayload = {
  make: "Toyota",
  model: "Innova",
  type: "SUV",
  year: 2022,
  fuelType: "Petrol",
  seatingCapacity: 7,
  location: "Kolkata",
  dailyRate: 2500,
};

describe("Admin Vehicle API", () => {
  beforeEach(async () => {
    adminToken = await loginAdmin();
  });

  describe("GET /api/v1/admin/vehicles", () => {
    it("should return empty list", async () => {
      const res = await request(app).get("/api/v1/admin/vehicles").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveLength(0);
    });

    it("should return vehicles list after adding one", async () => {
      await VehicleModel.create({ ...vehiclePayload, vehicleImage: "http://mock.img/car.jpg" });
      const res = await request(app).get("/api/v1/admin/vehicles").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
    });

    it("should filter by type", async () => {
      await VehicleModel.create({ ...vehiclePayload, vehicleImage: "http://mock.img/1.jpg" });
      await VehicleModel.create({ ...vehiclePayload, model: "City", type: "Sedan", vehicleImage: "http://mock.img/2.jpg" });
      const res = await request(app).get("/api/v1/admin/vehicles?type=SUV").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.every(v => v.type === "SUV")).toBe(true);
    });

    it("should return 401 without token", async () => {
      const res = await request(app).get("/api/v1/admin/vehicles");
      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/v1/admin/vehicles/:id", () => {
    it("should return a single vehicle", async () => {
      const v = await VehicleModel.create({ ...vehiclePayload, vehicleImage: "http://mock.img/car.jpg" });
      const res = await request(app).get(`/api/v1/admin/vehicles/${v._id}`).set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data._id.toString()).toBe(v._id.toString());
    });

    it("should return 404 for unknown id", async () => {
      const res = await request(app).get("/api/v1/admin/vehicles/64f0000000000000000000aa").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(404);
    });
  });

  describe("PUT /api/v1/admin/vehicles/:id", () => {
    it("should update vehicle daily rate", async () => {
      const v = await VehicleModel.create({ ...vehiclePayload, vehicleImage: "http://mock.img/car.jpg" });
      const res = await request(app)
        .put(`/api/v1/admin/vehicles/${v._id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ dailyRate: 3000 });
      expect(res.statusCode).toBe(200);
      expect(res.body.data.dailyRate).toBe(3000);
    });
  });

  describe("PATCH /api/v1/admin/vehicles/:id/toggle-availability", () => {
    it("should toggle vehicle availability", async () => {
      const v = await VehicleModel.create({ ...vehiclePayload, vehicleImage: "http://mock.img/car.jpg", isAvailable: true });
      const res = await request(app)
        .patch(`/api/v1/admin/vehicles/${v._id}/toggle-availability`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.isAvailable).toBe(false);
    });
  });

  describe("DELETE /api/v1/admin/vehicles/:id", () => {
    it("should delete a vehicle", async () => {
      const v = await VehicleModel.create({ ...vehiclePayload, vehicleImage: "http://mock.img/car.jpg" });
      const res = await request(app).delete(`/api/v1/admin/vehicles/${v._id}`).set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      const check = await VehicleModel.findById(v._id);
      expect(check).toBeNull();
    });

    it("should return 404 for non-existent vehicle", async () => {
      const res = await request(app).delete("/api/v1/admin/vehicles/64f0000000000000000000aa").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(404);
    });
  });
});
