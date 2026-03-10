const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

  // Personal Info
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  dateOfBirth: { type: String, required: true },
  nationalId: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },

  // Employment
  employmentStatus: {
    type: String,
    enum: ["employed", "self-employed", "unemployed", "retired", "student"],
    required: true,
  },
  employerName: { type: String },
  jobTitle: { type: String },
  monthlyIncome: { type: Number, required: true },
  employmentYears: { type: Number },

  // Loan Details
  loanAmount: { type: Number, required: true },
  loanPurpose: {
    type: String,
    enum: [
      "personal",
      "business",
      "education",
      "medical",
      "home_improvement",
      "debt_consolidation",
      "other",
    ],
    required: true,
  },
  loanDuration: { type: Number, required: true },
  collateral: { type: String },
  additionalNotes: { type: String },

  // Admin
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  adminNote: { type: String },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  reviewedAt: { type: Date },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

loanSchema.pre("save", async function () {
  this.updatedAt = Date.now();
});

module.exports = mongoose.model("Loan", loanSchema);
