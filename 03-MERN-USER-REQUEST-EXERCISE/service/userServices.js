const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");
const AppError = require("../utils/appError");

const getAllUsers = () => User.find();

const getUserById = async (id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new AppError(400, "Invalid user id");

  const user = await User.findById(id);
  if (!user) throw new AppError(404, "User not found");
  return user;
};

// Cascade delete: the user's requests go first, then the user
const deleteUser = async (id) => {
  const user = await getUserById(id);
  if (user.role === "ADMIN") {
    throw new AppError(403, "ADMIN account cannot be deleted");
  }

  const { deletedCount } = await Request.deleteMany({ user: new mongoose.Types.ObjectId(id) });
  await user.deleteOne();
  return deletedCount;
};

module.exports = { getAllUsers, getUserById, deleteUser };
