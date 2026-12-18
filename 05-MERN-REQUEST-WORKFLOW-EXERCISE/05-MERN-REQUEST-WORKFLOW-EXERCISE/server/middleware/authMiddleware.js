const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const httpError = require("../utils/httpError");

const protect = async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) throw httpError(401, "Not authorized, please login");

  const { id } = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(id);
  if (!user) throw httpError(401, "User no longer exists");

  req.user = user;
  next();
};

const authorizeRoles = (role) => (req, res, next) => {
  if (req.user.role !== role) throw httpError(403, `Access denied: ${role} role required`);
  next();
};

module.exports = { protect, authorizeRoles };
