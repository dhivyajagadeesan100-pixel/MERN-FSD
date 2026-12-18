// Run once from the server folder: node scripts/createAdmin.js
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createAdmin = async () => {
  const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_AGE } = process.env;
  if (!MONGO_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_AGE) {
    console.error("Set MONGO_URI and all four ADMIN_ values in .env first");
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(MONGO_URI);
    const existing = await User.findOne({ role: "ADMIN" });
    if (existing) {
      console.log("An ADMIN already exists: " + existing.email);
      return;
    }
    const admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      age: Number(ADMIN_AGE),
      role: "ADMIN",
    });
    console.log("Admin created: " + admin.email);
  } catch (error) {
    console.error("Failed to create admin: " + error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
