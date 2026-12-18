require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createAdmin = async () => {
  if (!process.env.MONGO_URI) {
    console.error("Missing environment variable: MONGO_URI");
    process.exit(1);
  }

  const name = process.env.ADMIN_NAME || "Admin";
  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const password = process.env.ADMIN_PASSWORD || "Admin@1234";
  const age = Number(process.env.ADMIN_AGE || 25);

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const existingAdmin = await User.findOne({ role: "ADMIN" });
    if (existingAdmin) {
      console.log("An ADMIN already exists: " + existingAdmin.email);
      console.log("No new admin was created.");
      await mongoose.disconnect();
      process.exit(0);
    }

    const admin = new User({
      name,
      email,
      password,
      age,
      role: "ADMIN",
    });

    await admin.save();
    console.log("Admin created successfully: " + admin.email);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    if (error.code === 11000) {
      console.error("This email already exists.");
    } else if (error.name === "ValidationError") {
      console.error("Validation failed:");
      Object.values(error.errors).forEach((e) => console.error(" - " + e.message));
    } else {
      console.error("Failed to create admin: " + error.message);
    }
    await mongoose.disconnect();
    process.exit(1);
  }
};

createAdmin();
