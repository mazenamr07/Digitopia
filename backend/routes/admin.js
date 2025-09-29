const express = require("express");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const Report = require("../models/Report");
const Admin = require("../models/Admin");

const router = express.Router();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
};

// Admin login
router.post(
  "/login",
  [
    body("username").notEmpty().withMessage("Username is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const { username, password } = req.body;

      // Find admin user
      const admin = await Admin.findOne({
        username: username.toLowerCase(),
        isActive: true,
      });

      if (!admin) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials",
        });
      }

      // Check password
      const isPasswordValid = await admin.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials",
        });
      }

      // Update last login
      admin.lastLogin = new Date();
      await admin.save();

      // Generate JWT token
      const token = jwt.sign(
        {
          id: admin._id,
          username: admin.username,
          role: admin.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
      );

      res.json({
        success: true,
        message: "Login successful",
        token,
        admin: {
          id: admin._id,
          username: admin.username,
          role: admin.role,
          permissions: admin.permissions,
        },
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({
        success: false,
        message: "Login failed",
      });
    }
  }
);

// Get all reports (admin only)
router.get("/reports", authenticateToken, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      crimeType,
      city,
      sortBy = "reportedDate",
      sortOrder = "desc",
    } = req.query;

    const filter = {};

    if (status) filter.status = status;
    if (crimeType) filter.crimeType = crimeType;
    if (city) filter["location.city"] = new RegExp(city, "i");

    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    const reports = await Report.find(filter)
      .select("-adminNotes") // Exclude admin notes from list view
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Report.countDocuments(filter);

    res.json({
      success: true,
      reports,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalReports: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching reports:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch reports",
    });
  }
});

// Get single report details (admin only)
router.get("/reports/:reportId", authenticateToken, async (req, res) => {
  try {
    const { reportId } = req.params;

    // Case-insensitive exact match for reportId to tolerate user input casing
    const report = await Report.findOne({
      reportId: { $regex: new RegExp(`^${reportId}$`, "i") },
    });
    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    res.json({
      success: true,
      report,
    });
  } catch (error) {
    console.error("Error fetching report:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch report",
    });
  }
});

// Update report status (admin only)
router.patch(
  "/reports/:reportId/status",
  authenticateToken,
  [
    body("status")
      .isIn(["pending", "under_review", "investigating", "resolved", "closed"])
      .withMessage("Invalid status"),
    body("priority")
      .optional()
      .isIn(["low", "medium", "high", "urgent"])
      .withMessage("Invalid priority"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const { reportId } = req.params;
      const { status, priority, adminNote } = req.body;

      const report = await Report.findOne({ reportId });
      if (!report) {
        return res.status(404).json({
          success: false,
          message: "Report not found",
        });
      }

      // Update report
      report.status = status;
      if (priority) report.priority = priority;

      // Add admin note if provided
      if (adminNote) {
        report.adminNotes.push({
          note: adminNote,
          addedBy: req.user.username,
        });
      }

      await report.save();

      res.json({
        success: true,
        message: "Report updated successfully",
        report: {
          reportId: report.reportId,
          status: report.status,
          priority: report.priority,
        },
      });
    } catch (error) {
      console.error("Error updating report:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update report",
      });
    }
  }
);

// Get dashboard statistics (admin only)
router.get("/dashboard", authenticateToken, async (req, res) => {
  try {
    const [
      totalReports,
      pendingReports,
      recentReports,
      crimeTypeStats,
      statusStats,
    ] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({ status: "pending" }),
      Report.countDocuments({
        reportedDate: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }),
      Report.aggregate([
        { $group: { _id: "$crimeType", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Report.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    res.json({
      success: true,
      stats: {
        totalReports,
        pendingReports,
        recentReports,
        crimeTypeStats,
        statusStats,
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
});

// Daily reports aggregation for last 30 days (admin only)
// Place this non-param route distinct from /reports/:reportId to avoid route conflicts
router.get("/reports/daily-series", authenticateToken, async (req, res) => {
  try {
    const since = new Date();
    since.setHours(0, 0, 0, 0); // include today clearly
    const startRange = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    startRange.setHours(0, 0, 0, 0);
    const data = await Report.aggregate([
      { $match: { reportedDate: { $gte: startRange } } },
      {
        $group: {
          _id: {
            y: { $year: "$reportedDate" },
            m: { $month: "$reportedDate" },
            d: { $dayOfMonth: "$reportedDate" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.y": 1, "_id.m": 1, "_id.d": 1 } },
    ]);

    const series = data.map((i) => ({
      date: new Date(i._id.y, i._id.m - 1, i._id.d).toISOString().slice(0, 10),
      count: i.count,
    }));

    res.json({ success: true, series });
  } catch (error) {
    console.error("Error fetching daily reports:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch daily series" });
  }
});

// Create admin user (super admin only)
router.post(
  "/create-admin",
  authenticateToken,
  [
    body("username")
      .isLength({ min: 3, max: 50 })
      .withMessage("Username must be 3-50 characters"),
    body("email").isEmail().withMessage("Valid email required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    body("role")
      .optional()
      .isIn(["admin", "super_admin"])
      .withMessage("Invalid role"),
  ],
  async (req, res) => {
    try {
      // Check if user has permission to create admins
      if (req.user.role !== "super_admin") {
        return res.status(403).json({
          success: false,
          message: "Insufficient permissions",
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const { username, email, password, role = "admin", profile } = req.body;

      // Check if username or email already exists
      const existingAdmin = await Admin.findOne({
        $or: [
          { username: username.toLowerCase() },
          { email: email.toLowerCase() },
        ],
      });

      if (existingAdmin) {
        return res.status(400).json({
          success: false,
          message: "Username or email already exists",
        });
      }

      const admin = new Admin({
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        password,
        role,
        profile,
      });

      await admin.save();

      res.status(201).json({
        success: true,
        message: "Admin created successfully",
        admin: {
          id: admin._id,
          username: admin.username,
          email: admin.email,
          role: admin.role,
        },
      });
    } catch (error) {
      console.error("Error creating admin:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create admin",
      });
    }
  }
);

// Verify token endpoint
router.get("/verify", authenticateToken, async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select("-password");
    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: "Admin not found or inactive",
      });
    }

    res.json({
      success: true,
      admin: {
        id: admin._id,
        username: admin.username,
        role: admin.role,
        permissions: admin.permissions,
      },
    });
  } catch (error) {
    console.error("Token verification error:", error);
    res.status(500).json({
      success: false,
      message: "Token verification failed",
    });
  }
});

module.exports = router;
