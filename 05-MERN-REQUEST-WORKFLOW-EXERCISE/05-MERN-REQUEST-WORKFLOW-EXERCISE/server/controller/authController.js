const authService = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
});

// Express 5 forwards errors from async handlers to errorMiddleware
const register = async (req, res) => {
  const user = await authService.registerUser(req.body || {});
  res.status(201).json({ success: true, message: "User registered successfully", data: user });
};

const login = async (req, res) => {
  const user = await authService.loginUser(req.body || {});
  res.cookie("token", generateToken(user._id), { ...cookieOptions(), maxAge: 24 * 60 * 60 * 1000 });
  res.status(200).json({ success: true, message: "Login successful", data: user });
};

const logout = (req, res) => {
  res.clearCookie("token", cookieOptions());
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

const me = (req, res) => {
  res.status(200).json({ success: true, message: "Profile fetched successfully", data: req.user });
};

module.exports = { register, login, logout, me };
