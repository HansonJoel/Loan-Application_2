const express = require("express");
const router = express.Router();
const {
  submitLoan,
  getMyLoans,
  getMyLoan,
  getAllLoans,
  getLoan,
  updateLoanStatus,
} = require("../controllers/loanController");
const { protect, adminOnly } = require("../middleware/auth");

// User routes
router.post("/", protect, submitLoan);
router.get("/my", protect, getMyLoans);
router.get("/my/:id", protect, getMyLoan);

// Admin routes
router.get("/", protect, adminOnly, getAllLoans);
router.get("/:id", protect, adminOnly, getLoan);
router.patch("/:id/status", protect, adminOnly, updateLoanStatus);

module.exports = router;
