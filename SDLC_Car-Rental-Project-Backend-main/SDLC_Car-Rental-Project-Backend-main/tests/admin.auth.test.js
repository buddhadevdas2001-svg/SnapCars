const request = require("supertest");
const app = require("../app");
const AdminModel = require("../app/models/admin");
const bcrypt = require("bcryptjs");

require("./setup");

describe("Admin Auth API", () => {
  const adminData = {
    adminName: "Super Admin",
    email: "admin@test.com",
    password: "admin123",
    phone: "9876543210",
  };

  // ─── Register ─────────────────────────────────────────────────────────────
  describe("POST /api/v1/admin/register", () => {
    it("should register a new admin and return 201", async () => {
      const res = await request(app).post("/api/v1/admin/register").send(adminData);
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.role).toBe("admin");
    });

    it("should return 409 if admin email already exists", async () => {
      await request(app).post("/api/v1/admin/register").send(adminData);
      const res = await request(app).post("/api/v1/admin/register").send(adminData);
      expect(res.statusCode).toBe(409);
    });

    it("should return 422 if phone is missing", async () => {
      const res = await request(app).post("/api/v1/admin/register").send({ ...adminData, phone: undefined });
      expect(res.statusCode).toBe(422);
    });

    it("should return 422 for invalid email", async () => {
      const res = await request(app).post("/api/v1/admin/register").send({ ...adminData, email: "bademail" });
      expect(res.statusCode).toBe(422);
    });
  });

  // ─── Login ────────────────────────────────────────────────────────────────
  describe("POST /api/v1/admin/login", () => {
    beforeEach(async () => {
      const hashed = await bcrypt.hash(adminData.password, 10);
      await AdminModel.create({ ...adminData, password: hashed });
    });

    it("should login successfully and return tokens", async () => {
      const res = await request(app).post("/api/v1/admin/login").send({ email: adminData.email, password: adminData.password });
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.tokens.accessToken).toBeDefined();
      expect(res.body.tokens.refreshToken).toBeDefined();
      expect(res.body.data.role).toBe("admin");
    });

    it("should return 401 for wrong password", async () => {
      const res = await request(app).post("/api/v1/admin/login").send({ email: adminData.email, password: "wrongpass" });
      expect(res.statusCode).toBe(401);
    });

    it("should return 401 for unknown email", async () => {
      const res = await request(app).post("/api/v1/admin/login").send({ email: "ghost@x.com", password: "pass" });
      expect(res.statusCode).toBe(401);
    });

    it("should return 403 if account inactive", async () => {
      await AdminModel.findOneAndUpdate({ email: adminData.email }, { isActive: "Inactive" });
      const res = await request(app).post("/api/v1/admin/login").send({ email: adminData.email, password: adminData.password });
      expect(res.statusCode).toBe(403);
    });
  });

  // ─── Refresh Token ────────────────────────────────────────────────────────
  describe("POST /api/v1/admin/refresh-token", () => {
    it("should return new access token", async () => {
      const hashed = await bcrypt.hash(adminData.password, 10);
      await AdminModel.create({ ...adminData, password: hashed });
      const loginRes = await request(app).post("/api/v1/admin/login").send({ email: adminData.email, password: adminData.password });
      const { refreshToken } = loginRes.body.tokens;
      const res = await request(app).post("/api/v1/admin/refresh-token").send({ refreshToken });
      expect(res.statusCode).toBe(200);
      expect(res.body.accessToken).toBeDefined();
    });
  });
});
