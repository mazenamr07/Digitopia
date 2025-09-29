const mongoose = require("mongoose");
const Admin = require("../models/Admin");
require("dotenv").config();

async function createAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/crime-reporting",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );

    console.log("Connected to MongoDB");

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({
      $or: [{ email: "admin@example.com" }, { username: "admin" }],
    });

    if (existingAdmin) {
      console.log("Admin user already exists!");
      console.log(`Username: ${existingAdmin.username}`);
      console.log(`Email: ${existingAdmin.email}`);
      process.exit(0);
    }

    // Create new admin user
    const adminData = {
      username: "admin",
      email: "admin@example.com",
      password: "admin123", // Change this in production!
      role: "super_admin",
      profile: {
        firstName: "System",
        lastName: "Administrator",
        department: "IT Department",
      },
      permissions: {
        canViewReports: true,
        canEditReports: true,
        canDeleteReports: true,
        canManageAdmins: true,
      },
    };

    const admin = new Admin(adminData);
    await admin.save();

    console.log("✅ Admin user created successfully!");
    console.log("📧 Email: admin@example.com");
    console.log("👤 Username: admin");
    console.log("🔑 Password: admin123");
    console.log("⚠️  IMPORTANT: Change the password after first login!");
  } catch (error) {
    console.error("❌ Error creating admin user:", error.message);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log("Database connection closed");
  }
}

// Run the script
createAdmin();

