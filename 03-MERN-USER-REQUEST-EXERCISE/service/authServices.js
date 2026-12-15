const User = require("../model/userSchema");
const AppError = require("../utils/appError");

// Only these fields are taken from the body, so role is always the default (USER)
const registerUser = ({ name, email, password, age }) =>
  User.create({ name, email, password, age });

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select("+password");
  if (!user) throw new AppError(404, "User not found with this email");

  const isMatch = await user.comparePassword(String(password));
  if (!isMatch) throw new AppError(401, "Incorrect password");

  return user;
};

module.exports = { registerUser, loginUser };
