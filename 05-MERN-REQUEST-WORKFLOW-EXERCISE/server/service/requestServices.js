const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const httpError = require("../utils/httpError");

const EDITABLE = ["loanType", "amount", "tenureMonths", "purpose"];
const NOT_DELETED = { isDeleted: { $ne: true } };

const populate = (query) =>
  query.populate("user", "name email role").populate("reviewedBy", "name email");

const isOwner = (request, user) => request.user.equals(user._id);

// Checks 3 to 5: valid id, exists and not discarded, visible to this user
const findVisible = async (id, user) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, "Invalid request id");

  const request = await Request.findOne({ _id: id, ...NOT_DELETED });
  const hiddenDraft = user.role === "ADMIN" && request?.status === "DRAFT";
  if (!request || hiddenDraft) throw httpError(404, "Request not found");

  return request;
};

// Checks 6 and 7 for the owner-only actions
const findForOwner = async (id, user, requiredStatus, conflictMessage) => {
  const request = await findVisible(id, user);
  if (!isOwner(request, user)) {
    throw httpError(403, "Access denied: only the owner can edit, submit, cancel or discard this request");
  }
  if (request.status !== requiredStatus) throw httpError(409, conflictMessage);
  return request;
};

// The status is part of the filter, so two clicks arriving together cannot both win
const transition = async (id, fromStatus, changes, conflictMessage) => {
  const updated = await Request.findOneAndUpdate(
    { _id: id, status: fromStatus, ...NOT_DELETED },
    { $set: changes },
    { returnDocument: "after", runValidators: true }
  );
  if (!updated) throw httpError(409, conflictMessage);
  return updated;
};

const createDraft = async (body, user) => {
  const { loanType, amount, tenureMonths, purpose } = body;
  return Request.create({ loanType, amount, tenureMonths, purpose, user: user._id });
};

const listMine = (user) =>
  populate(Request.find({ user: user._id, ...NOT_DELETED })).sort({ createdAt: -1 });

const listAll = () =>
  populate(Request.find({ status: { $ne: "DRAFT" }, ...NOT_DELETED })).sort({ createdAt: -1 });

const getOne = async (id, user) => {
  const request = await findVisible(id, user);
  if (user.role !== "ADMIN" && !isOwner(request, user)) {
    throw httpError(403, "Access denied: you can only access your own requests");
  }
  return populate(Request.findById(request._id));
};

const editDraft = async (id, body, user) => {
  const message = "Only DRAFT requests can be edited";
  const request = await findForOwner(id, user, "DRAFT", message);

  const keys = Object.keys(body);
  if (keys.length === 0) throw httpError(400, "No fields provided to update");
  if (keys.some((key) => !EDITABLE.includes(key))) {
    throw httpError(400, "Only loanType, amount, tenureMonths and purpose can be edited");
  }

  request.set(body);
  await request.validate();
  const changes = Object.fromEntries(keys.map((key) => [key, request.get(key)]));
  return transition(id, "DRAFT", changes, message);
};

const submitDraft = async (id, user) => {
  const message = "Only DRAFT requests can be submitted";
  await findForOwner(id, user, "DRAFT", message);
  return transition(id, "DRAFT", { status: "PENDING", submittedAt: new Date() }, message);
};

const discardDraft = async (id, user) => {
  const message = "Only DRAFT requests can be discarded";
  await findForOwner(id, user, "DRAFT", message);
  return transition(id, "DRAFT", { isDeleted: true, deletedAt: new Date() }, message);
};

const cancelRequest = async (id, user) => {
  const message = "Only PENDING requests can be cancelled";
  await findForOwner(id, user, "PENDING", message);
  return transition(id, "PENDING", { status: "CANCELLED" }, message);
};

const decideRequest = async (id, body, admin) => {
  const message = "Only PENDING requests can be approved or rejected";
  const request = await findVisible(id, admin);
  if (request.status !== "PENDING") throw httpError(409, message);

  const { status, remarks } = body;
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw httpError(400, "Status must be APPROVED or REJECTED");
  }
  const text = typeof remarks === "string" ? remarks.trim() : "";
  if (status === "REJECTED" && !text) {
    throw httpError(400, "Remarks are required when rejecting a request");
  }

  const changes = { status, reviewedBy: admin._id, reviewedAt: new Date() };
  if (text) changes.remarks = text;
  return transition(id, "PENDING", changes, message);
};

module.exports = {
  createDraft,
  listMine,
  listAll,
  getOne,
  editDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
};
