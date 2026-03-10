const Loan = require("../models/Loan");

// USER: Submit loan application
exports.submitLoan = async (req, res) => {
  try {
    const loan = await Loan.create({ ...req.body, user: req.user._id });
    res
      .status(201)
      .json({
        success: true,
        message: "Loan application submitted successfully.",
        loan,
      });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// USER: Get own loans
exports.getMyLoans = async (req, res) => {
  try {
    const loans = await Loan.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, count: loans.length, loans });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// USER: Get single loan (own)
exports.getMyLoan = async (req, res) => {
  try {
    const loan = await Loan.findOne({ _id: req.params.id, user: req.user._id });
    if (!loan)
      return res
        .status(404)
        .json({ success: false, message: "Loan application not found." });
    res.json({ success: true, loan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADMIN: Get all loans with filters
exports.getAllLoans = async (req, res) => {
  try {
    const { status, startDate, endDate, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (status && status !== "all") filter.status = status;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const skip = (page - 1) * limit;
    const total = await Loan.countDocuments(filter);
    const loans = await Loan.find(filter)
      .populate("user", "firstName lastName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Stats
    const stats = await Loan.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$loanAmount" },
        },
      },
    ]);

    res.json({
      success: true,
      count: total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      loans,
      stats,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADMIN: Get single loan
exports.getLoan = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id).populate(
      "user",
      "firstName lastName email phone",
    );
    if (!loan)
      return res
        .status(404)
        .json({ success: false, message: "Loan not found." });
    res.json({ success: true, loan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADMIN: Update loan status
exports.updateLoanStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status value." });
    }
    const loan = await Loan.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminNote,
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      },
      { new: true },
    );
    if (!loan)
      return res
        .status(404)
        .json({ success: false, message: "Loan not found." });
    res.json({
      success: true,
      message: `Loan status updated to ${status}.`,
      loan,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
