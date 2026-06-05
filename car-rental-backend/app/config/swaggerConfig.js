const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "🚗 Car Rental System API",
      version: "1.0.0",
      description: `
## Online Car Rental System – REST API Documentation

A full-featured car rental backend built with **Node.js**, **Express.js**, and **MongoDB**.

### Features
- 👤 Customer registration with **Email OTP Verification**
- 🚗 Vehicle browsing, filtering by type/location/date
- 📅 Booking with availability conflict check
- 🔐 JWT Access + Refresh Token authentication
- 🛡️ Admin panel for full system management
- 📧 Email notifications (booking confirmation, OTP)

### Authentication
Use the \`Authorize\` button to set your **Bearer token** for protected routes.
      `,
      contact: {
        name: "Car Rental System",
        email: "admin@carrental.com",
      },
    },
    servers: [
      { url: "http://localhost:4009", description: "Local Development" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
          },
        },
        ValidationError: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Validation failed" },
            errors: { type: "array", items: { type: "string" } },
          },
        },
        User: {
          type: "object",
          properties: {
            _id: { type: "string" },
            userName: { type: "string" },
            email: { type: "string" },
            licenseNumber: { type: "string" },
            isEmailVerified: { type: "boolean" },
            isLicenseVerified: { type: "boolean" },
            isActive: { type: "string", enum: ["Active", "Inactive"] },
            role: { type: "string", enum: ["customer", "admin"] },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        Vehicle: {
          type: "object",
          properties: {
            _id: { type: "string" },
            make: { type: "string" },
            model: { type: "string" },
            type: { type: "string", enum: ["SUV", "Sedan", "Hatchback", "Bike"] },
            year: { type: "number" },
            vehicleImage: { type: "string" },
            fuelType: { type: "string", enum: ["Petrol", "Diesel", "Electric", "CNG", "Hybrid"] },
            seatingCapacity: { type: "number" },
            location: { type: "string" },
            dailyRate: { type: "number" },
            isAvailable: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        Booking: {
          type: "object",
          properties: {
            _id: { type: "string" },
            startDate: { type: "string", format: "date" },
            endDate: { type: "string", format: "date" },
            totalAmount: { type: "number" },
            status: { type: "string", enum: ["confirmed", "cancelled", "completed"] },
            bookedAt: { type: "string", format: "date-time" },
            user: { $ref: "#/components/schemas/User" },
            vehicle: { $ref: "#/components/schemas/Vehicle" },
          },
        },
        MaintenanceLog: {
          type: "object",
          properties: {
            _id: { type: "string" },
            vehicleId: { type: "string" },
            description: { type: "string" },
            performedOn: { type: "string", format: "date" },
            performedBy: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
            vehicle: { $ref: "#/components/schemas/Vehicle" },
          },
        },
        PricingRule: {
          type: "object",
          properties: {
            _id: { type: "string" },
            vehicleId: { type: "string" },
            minDays: { type: "number" },
            discountPercentage: { type: "number" },
            effectiveFrom: { type: "string", format: "date" },
            effectiveUntil: { type: "string", format: "date" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        TokenResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string" },
            tokens: {
              type: "object",
              properties: {
                accessToken: { type: "string" },
                refreshToken: { type: "string" },
              },
            },
            user: { $ref: "#/components/schemas/User" },
          },
        },
      },
    },
    security: [],
    tags: [
      { name: "User Auth", description: "User registration, OTP verification, login" },
      { name: "User", description: "User profile and license upload" },
      { name: "User - Vehicles", description: "Browse and filter vehicles" },
      { name: "User - Bookings", description: "Create and manage user bookings" },
      { name: "Admin Auth", description: "Admin registration and login" },
      { name: "Admin - Dashboard", description: "System statistics" },
      { name: "Admin - Users", description: "Manage customers" },
      { name: "Admin - Vehicles", description: "Manage vehicle fleet" },
      { name: "Admin - Bookings", description: "Manage all bookings" },
      { name: "Admin - Maintenance", description: "Vehicle maintenance logs" },
      { name: "Admin - Pricing", description: "Seasonal pricing rules" },
      { name: "Admin - Analytics", description: "Revenue and booking analytics" },
    ],
  },
  apis: ["./app/controller/*.js", "./app/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
