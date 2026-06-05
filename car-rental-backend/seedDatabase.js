require("./app/config/dnsSetup");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const UserModel = require("./app/models/users");
const AdminModel = require("./app/models/admin");
const VehicleModel = require("./app/models/vehicles");

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("✅ Connected to MongoDB");

    // Clear existing test data
    await UserModel.deleteMany({ email: { $in: ["testuser@example.com", "john@example.com"] } });
    await AdminModel.deleteMany({ email: { $in: ["admin@carrental.com", "testadmin@example.com"] } });
    console.log("🧹 Cleared existing test data");

    // Create test customer user
    const hashedPassword = await bcrypt.hash("password123", 10);
    const testUser = await UserModel.create({
      userName: "Test User",
      email: "testuser@example.com",
      password: hashedPassword,
      licenseNumber: "DL1234567890",
      isEmailVerified: true, // Already verified so they can login
      isActive: "Active",
      role: "customer",
    });
    console.log("✅ Created test customer:", testUser.email);

    // Create test admin user
    const hashedAdminPassword = await bcrypt.hash("admin123", 10);
    const testAdmin = await AdminModel.create({
      adminName: "Test Admin",
      email: "admin@carrental.com",
      password: hashedAdminPassword,
      phone: "9876543210",
      role: "admin",
    });
    console.log("✅ Created test admin:", testAdmin.email);

    // Seed some vehicles (make sure there are multiple available vehicles for testing)
    await VehicleModel.deleteMany({ make: { $in: ["Toyota", "Hyundai", "Mahindra"] } });
    const vehicles = [
      {
        make: "Toyota",
        model: "Fortuner",
        type: "SUV",
        year: 2021,
        vehicleImage: "./img/card.png",
        fuelType: "Diesel",
        seatingCapacity: 7,
        location: "New York",
        isAvailable: true,
        dailyRate: 3500,
      },
      {
        make: "Hyundai",
        model: "Creta",
        type: "SUV",
        year: 2020,
        vehicleImage: "./img/card(1).png",
        fuelType: "Petrol",
        seatingCapacity: 5,
        location: "New York",
        isAvailable: true,
        dailyRate: 1800,
      },
      {
        make: "Mahindra",
        model: "Thar",
        type: "Hatchback",
        year: 2022,
        vehicleImage: "./img/card(2).png",
        fuelType: "Petrol",
        seatingCapacity: 4,
        location: "New York",
        isAvailable: false,
        dailyRate: 2200,
      },
    ];
    await VehicleModel.insertMany(vehicles);
    console.log("✅ Seeded vehicles for testing");

    console.log("\n📋 Test Credentials:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("Customer Login:");
    console.log("  Email: testuser@example.com");
    console.log("  Password: password123");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("Admin Login:");
    console.log("  Email: admin@carrental.com");
    console.log("  Password: admin123");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    await mongoose.connection.close();
    console.log("\n✅ Database seeding complete!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error.message);
    process.exit(1);
  }
}

seedDatabase();
