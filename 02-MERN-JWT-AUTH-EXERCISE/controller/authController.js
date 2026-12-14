const authService = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 24 * 60 * 60 * 1000,
});

const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await authService.loginUser(req.body);
    const token = generateToken(user._id);

    res.cookie("token", token, getCookieOptions());

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  const clearOptions = getCookieOptions();
  delete clearOptions.maxAge;

  res.clearCookie("token", clearOptions);
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
};

module.exports = { register, login, logout, getMe };
