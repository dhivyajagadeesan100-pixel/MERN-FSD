const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.statusCode ? err.message : "Internal server error";
  let errors;

  if (err.name === "ValidationError") {
    status = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) =>
      e.name === "CastError" ? `Invalid value for ${e.path}` : e.message
    );
  } else if (err.code === 11000) {
    status = 409;
    message = "Email already exists";
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.name === "TokenExpiredError") {
    status = 401;
    message = "Token expired, please login again";
  } else if (err.name === "JsonWebTokenError") {
    status = 401;
    message = "Invalid token";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON body";
  }

  if (status === 500) console.error(err);

  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};

module.exports = { notFound, errorHandler };
