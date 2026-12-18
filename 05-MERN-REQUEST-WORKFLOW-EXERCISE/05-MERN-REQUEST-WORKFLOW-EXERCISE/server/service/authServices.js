const bcrypt = require("bcryptjs");
const User = require("../model/userSchema");
const httpError = require("../utils/httpError");

const withoutPassword = (user) => {
  const plain = user.toObject();
  delete plain.password;
  return plain;
};

const registerUser = async ({ name, email, password, age }) => {
  // role is never taken from the body
  const user = await User.create({ name, email, password, age });
  return withoutPassword(user);
};

const loginUser = async ({ email, password }) => {
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw httpError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user) throw httpError(404, "User not found with this email");

  const matches = await bcrypt.compare(password, user.password);
  if (!matches) throw httpError(401, "Incorrect password");

  return withoutPassword(user);
};

module.exports = { registerUser, loginUser };
