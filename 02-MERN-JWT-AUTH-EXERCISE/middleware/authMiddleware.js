const jwt = require("jsonwebtoken");
const User = require("../model/userSchema.js");

const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      const err = new Error("Not authorized, please login");
      err.statusCode = 401;
      return next(err);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      const err = new Error("User no longer exists");
      err.statusCode = 401;
      return next(err);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      const err = new Error(`Access denied: ${roles.join(" or ")} role required`);
      err.statusCode = 403;
      return next(err);
    }
    next();
  };
};

const ownProfileOrAdmin = (req, res, next) => {
  const isOwner = req.user._id.toString() === req.params.id;
  const isAdmin = req.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    const err = new Error("Access denied: you can only access your own profile");
    err.statusCode = 403;
    return next(err);
  }
  next();
};

module.exports = { protect, authorizeRoles, ownProfileOrAdmin };
