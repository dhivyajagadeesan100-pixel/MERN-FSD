const mongoose = require("mongoose");

const LOAN_TYPES = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];
const STATUSES = ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

const requestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    loanType: {
      type: String,
      required: [true, "Loan type is required"],
      enum: { values: LOAN_TYPES, message: "Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE" },
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [10000, "Amount must be at least 10,000"],
      max: [10000000, "Amount cannot exceed 10,000,000"],
    },
    tenureMonths: {
      type: Number,
      required: [true, "Tenure is required"],
      min: [6, "Tenure must be at least 6 months"],
      max: [360, "Tenure cannot exceed 360 months"],
      validate: { validator: Number.isInteger, message: "Tenure must be a whole number of months" },
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
      minlength: [10, "Purpose must be at least 10 characters"],
      maxlength: [200, "Purpose cannot exceed 200 characters"],
    },
    status: { type: String, enum: STATUSES, default: "DRAFT" },
    submittedAt: Date,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    remarks: { type: String, trim: true, maxlength: [300, "Remarks cannot exceed 300 characters"] },
    reviewedAt: Date,
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
