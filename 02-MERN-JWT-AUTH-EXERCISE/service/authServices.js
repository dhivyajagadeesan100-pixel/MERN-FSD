const User = require("../model/userSchema.js");

const registerUser = async ({ name, email, password, age }) => {
  const user = new User({
    name,
    email,
    password,
    age,
    role: "USER",
  });
  await user.save();

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    const err = new Error("Email and password are required");
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user) {
    const err = new Error("User not found with this email");
    err.statusCode = 404;
    throw err;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error("Incorrect password");
    err.statusCode = 401;
    throw err;
  }

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

module.exports = { registerUser, loginUser };
