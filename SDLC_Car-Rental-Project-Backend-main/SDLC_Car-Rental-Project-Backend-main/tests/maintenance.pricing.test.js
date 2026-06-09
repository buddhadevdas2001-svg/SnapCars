const request = require("supertest");
const app = require("../app");
const AdminModel = require("../app/models/admin");
const VehicleModel = require("../app/models/vehicles");
const MaintenanceLogModel = require("../app/models/maintenance");
const PricingRuleModel = require("../app/models/pricingRule");
const bcrypt = require("bcryptjs");

require("./setup");

jest.mock("../app/utils/CloudinaryStorage", () => {
  const multer = require("multer");
  return multer({ storage: multer.memoryStorage() });
});

let adminToken, vehicleId;

beforeEach(async () => {
  const hashed = await bcrypt.hash("admin123", 10);
  await AdminModel.create({ adminName: "Admin", email: "admin@test.com", password: hashed, phone: "9876543210" });
  const loginRes = await request(app).post("/api/v1/admin/login").send({ email: "admin@test.com", password: "admin123" });
  adminToken = loginRes.body.tokens.accessToken;

  const vehicle = await VehicleModel.create({
    make: "Maruti", model: "Swift", type: "Hatchback", year: 2021,
    vehicleImage: "http://mock.img/swift.jpg", fuelType: "Petrol",
    seatingCapacity: 5, location: "Mumbai", dailyRate: 1200, isAvailable: true,
  });
  vehicleId = vehicle._id.toString();
});

// ─── Maintenance Tests ────────────────────────────────────────────────────────
describe("Maintenance Logs API", () => {
  const logPayload = () => ({
    vehicleId,
    description: "Oil change and brake check",
    performedOn: "2027-01-15",
    performedBy: "AutoCare Garage",
  });

  describe("POST /api/v1/admin/maintenance", () => {
    it("should add a maintenance log and mark vehicle unavailable", async () => {
      const res = await request(app)
        .post("/api/v1/admin/maintenance")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(logPayload());
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      const vehicle = await VehicleModel.findById(vehicleId);
      expect(vehicle.isAvailable).toBe(false);
    });

    it("should return 404 for unknown vehicleId", async () => {
      const res = await request(app)
        .post("/api/v1/admin/maintenance")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...logPayload(), vehicleId: "64f0000000000000000000aa" });
      expect(res.statusCode).toBe(404);
    });

    it("should return 422 if description is missing", async () => {
      const { description, ...rest } = logPayload();
      const res = await request(app)
        .post("/api/v1/admin/maintenance")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(rest);
      expect(res.statusCode).toBe(422);
    });

    it("should return 401 without token", async () => {
      const res = await request(app).post("/api/v1/admin/maintenance").send(logPayload());
      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/v1/admin/maintenance", () => {
    it("should return all maintenance logs with vehicle info", async () => {
      await MaintenanceLogModel.create({ vehicleId, description: "Tire check", performedOn: "2027-01-10", performedBy: "GaragePro" });
      const res = await request(app).get("/api/v1/admin/maintenance").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
      expect(res.body.data[0].vehicle).toBeDefined();
    });

    it("should filter by vehicleId", async () => {
      await MaintenanceLogModel.create({ vehicleId, description: "Test", performedOn: "2027-01-10", performedBy: "Garage" });
      const res = await request(app)
        .get(`/api/v1/admin/maintenance?vehicleId=${vehicleId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
    });
  });

  describe("DELETE /api/v1/admin/maintenance/:id", () => {
    it("should delete a maintenance log", async () => {
      const log = await MaintenanceLogModel.create({ vehicleId, description: "Cleanup", performedOn: "2027-01-10", performedBy: "Team" });
      const res = await request(app)
        .delete(`/api/v1/admin/maintenance/${log._id}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      const check = await MaintenanceLogModel.findById(log._id);
      expect(check).toBeNull();
    });
  });
});

// ─── Pricing Rules Tests ──────────────────────────────────────────────────────
describe("Pricing Rules API", () => {
  const rulePayload = {
    vehicleType: "SUV",
    season: "Monsoon",
    fromDate: "2027-07-01",
    toDate: "2027-08-31",
    multiplier: 1.2,
  };

  describe("POST /api/v1/admin/pricing-rules", () => {
    it("should create a pricing rule", async () => {
      const res = await request(app)
        .post("/api/v1/admin/pricing-rules")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(rulePayload);
      expect(res.statusCode).toBe(201);
      expect(res.body.data.multiplier).toBe(1.2);
    });

    it("should return 422 for invalid vehicleType", async () => {
      const res = await request(app)
        .post("/api/v1/admin/pricing-rules")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...rulePayload, vehicleType: "Truck" });
      expect(res.statusCode).toBe(422);
    });

    it("should return 422 if toDate before fromDate", async () => {
      const res = await request(app)
        .post("/api/v1/admin/pricing-rules")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...rulePayload, fromDate: "2027-09-01", toDate: "2027-08-01" });
      expect(res.statusCode).toBe(422);
    });

    it("should return 401 without token", async () => {
      const res = await request(app).post("/api/v1/admin/pricing-rules").send(rulePayload);
      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/v1/admin/pricing-rules", () => {
    it("should return all pricing rules", async () => {
      await PricingRuleModel.create(rulePayload);
      const res = await request(app).get("/api/v1/admin/pricing-rules").set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
    });
  });

  describe("PUT /api/v1/admin/pricing-rules/:id", () => {
    it("should update a pricing rule multiplier", async () => {
      const rule = await PricingRuleModel.create(rulePayload);
      const res = await request(app)
        .put(`/api/v1/admin/pricing-rules/${rule._id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ multiplier: 1.5 });
      expect(res.statusCode).toBe(200);
      expect(res.body.data.multiplier).toBe(1.5);
    });
  });

  describe("DELETE /api/v1/admin/pricing-rules/:id", () => {
    it("should delete a pricing rule", async () => {
      const rule = await PricingRuleModel.create(rulePayload);
      const res = await request(app)
        .delete(`/api/v1/admin/pricing-rules/${rule._id}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      const check = await PricingRuleModel.findById(rule._id);
      expect(check).toBeNull();
    });
  });
});
