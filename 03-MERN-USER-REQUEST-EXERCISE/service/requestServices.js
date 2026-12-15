const Request = require("../model/requestSchema");
const AppError = require("../utils/appError");

const EDITABLE_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];

// Order of checks: valid id (400), then exists (404)
const findRequest = async (id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new AppError(400, "Invalid request id");

  const request = await Request.findById(id);
  if (!request) throw new AppError(404, "Request not found");
  return request;
};

const ensurePending = (request) => {
  if (request.status !== "PENDING") {
    throw new AppError(409, `Request is already ${request.status} and cannot be changed`);
  }
};

const ensureOwner = (request, user) => {
  if (!request.user.equals(user._id)) {
    throw new AppError(403, "Access denied: only the owner can edit or cancel this request");
  }
};

// Extra keys such as user, status or reviewedBy are ignored
const createRequest = ({ loanType, amount, tenureMonths, purpose }, userId) =>
  Request.create({ loanType, amount, tenureMonths, purpose, user: userId });

const getRequestsByUser = (userId) => Request.find({ user: userId }).sort({ createdAt: -1 });

const getAllRequests = () =>
  Request.find().sort({ createdAt: -1 }).populate("user", "name email role");

const getRequestById = async (id, currentUser) => {
  const request = await findRequest(id);

  // Check ownership before populate, while request.user is still an ObjectId
  if (currentUser.role !== "ADMIN" && !request.user.equals(currentUser._id)) {
    throw new AppError(403, "Access denied: you can only access your own requests");
  }

  return request.populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);
};

const updateRequest = async (id, body, currentUser) => {
  const request = await findRequest(id);
  ensureOwner(request, currentUser);
  ensurePending(request);

  const keys = Object.keys(body);
  if (keys.length === 0) throw new AppError(400, "No fields provided to update");
  if (!keys.every((key) => EDITABLE_FIELDS.includes(key))) {
    throw new AppError(400, "Only loanType, amount, tenureMonths and purpose can be edited");
  }

  request.set(body);
  return request.save(); // save() runs the validators
};

const cancelRequest = async (id, currentUser) => {
  const request = await findRequest(id);
  ensureOwner(request, currentUser);
  ensurePending(request);

  request.status = "CANCELLED";
  return request.save();
};

const decideRequest = async (id, { status, remarks }, admin) => {
  const request = await findRequest(id);
  ensurePending(request);

  if (!["APPROVED", "REJECTED"].includes(status)) {
    throw new AppError(400, "Status must be APPROVED or REJECTED");
  }
  if (status === "REJECTED" && (typeof remarks !== "string" || !remarks.trim())) {
    throw new AppError(400, "Remarks are required when rejecting a request");
  }

  request.set({ status, remarks, reviewedBy: admin._id, reviewedAt: new Date() });
  return request.save();
};

module.exports = {
  createRequest,
  getRequestsByUser,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  decideRequest,
};
