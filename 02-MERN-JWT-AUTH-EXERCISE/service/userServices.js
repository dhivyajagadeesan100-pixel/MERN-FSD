const mongoose = require("mongoose");
const User = require("../model/userSchema.js");

const validateObjectId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const err = new Error("Invalid user id");
    err.statusCode = 400;
    throw err;
  }
};

const getAllUsers = async () => {
  return await User.find();
};

const getUserById = async (id) => {
  validateObjectId(id);
  const user = await User.findById(id);
  if (!user) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const updateUser = async (id, updates, currentUser) => {
  validateObjectId(id);

  if (!updates || Object.keys(updates).length === 0) {
    const err = new Error("No fields provided to update");
    err.statusCode = 400;
    throw err;
  }

  if ("role" in updates && currentUser.role !== "ADMIN") {
    const err = new Error("Only ADMIN can change a role");
    err.statusCode = 403;
    throw err;
  }

  const user = await User.findById(id).select("+password");
  if (!user) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }

  const allowedFields = ["name", "email", "password", "age", "role"];
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) {
      user[field] = updates[field];
    }
  });

  await user.save();

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

const deleteUser = async (id) => {
  validateObjectId(id);
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }
  return user;
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
