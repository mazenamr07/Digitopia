const express = require("express");
const { body, validationResult } = require("express-validator");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Report = require("../models/Report");
const securityShield = require("../middleware/securityShield");

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/reports";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5, // Maximum 5 files
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(
        new Error(
          "Invalid file type. Only images, PDFs, and documents are allowed."
        )
      );
    }
  },
});

// Middleware to parse nested JSON fields if they arrive as strings (from FormData)
const parseJSONFields = (req, res, next) => {
  try {
    const fieldsToParse = ["location", "additionalInfo", "contactPreferences"];
    for (const fieldName of fieldsToParse) {
      const rawValue = req.body?.[fieldName];
      if (typeof rawValue === "string") {
        try {
          req.body[fieldName] = JSON.parse(rawValue);
        } catch (e) {
          // ignore parse error; validation will catch invalid structure
        }
      } else if (rawValue == null) {
        // Support bracket notation like location[address], additionalInfo[witnesses]
        const prefix = fieldName + "[";
        const entries = Object.keys(req.body)
          .filter((k) => k.startsWith(prefix) && k.endsWith("]"))
          .map((k) => ({ key: k.slice(prefix.length, -1), val: req.body[k] }));
        if (entries.length) {
          const obj = {};
          for (const { key, val } of entries) {
            // convert booleans for contactPreferences
            if (
              fieldName === "contactPreferences" &&
              (val === "true" || val === "false")
            ) {
              obj[key] = val === "true";
            } else {
              obj[key] = val;
            }
          }
          req.body[fieldName] = obj;
        }
      }
    }
    next();
  } catch (err) {
    next(err);
  }
};

// Validation rules for report submission
const reportValidation = [
  body("crimeType")
    .isIn([
      "theft",
      "burglary",
      "robbery",
      "assault",
      "vandalism",
      "fraud",
      "cybercrime",
      "domestic_violence",
      "drug_related",
      "traffic_violation",
      "public_disturbance",
      "other",
    ])
    .withMessage("Invalid crime type"),

  body("description")
    .isLength({ min: 10, max: 5000 })
    .withMessage("Description must be between 10 and 5000 characters"),

  body("location.address")
    .isLength({ min: 5, max: 500 })
    .withMessage("Address must be between 5 and 500 characters"),

  body("location.city")
    .isLength({ min: 2, max: 100 })
    .withMessage("City must be between 2 and 100 characters"),

  body("location.state")
    .isLength({ min: 2, max: 100 })
    .withMessage("State must be between 2 and 100 characters"),

  body("incidentDate").isISO8601().withMessage("Invalid incident date format"),

  body("additionalInfo.witnesses")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Witnesses info must not exceed 1000 characters"),

  body("additionalInfo.evidence")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Evidence info must not exceed 1000 characters"),

  body("additionalInfo.suspectDescription")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Suspect description must not exceed 1000 characters"),
];

// Submit anonymous crime report
router.post(
  "/submit",
  securityShield.checkBlocked,
  securityShield.reportLimiter,
  upload.array("attachments", 5),
  parseJSONFields,
  reportValidation,
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const {
        crimeType,
        description,
        location,
        incidentDate,
        additionalInfo,
        contactPreferences,
      } = req.body;

      // Process uploaded files
      const attachments = req.files
        ? req.files.map((file) => ({
            filename: file.filename,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
          }))
        : [];

      // Create new report
      const report = new Report({
        crimeType,
        description,
        location: {
          address: location.address,
          city: location.city,
          state: location.state,
          zipCode: location.zipCode,
          coordinates: location.coordinates,
        },
        incidentDate: new Date(incidentDate),
        additionalInfo: additionalInfo || {},
        attachments,
        contactPreferences: contactPreferences || {},
      });

      await report.save();

      res.status(201).json({
        success: true,
        message: "Report submitted successfully",
        reportId: report.reportId,
      });
    } catch (error) {
      console.error("Error submitting report:", error);
      res.status(500).json({
        success: false,
        message: "Failed to submit report",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }
);

// Get report status by report ID (anonymous check)
router.get("/status/:reportId", async (req, res) => {
  try {
    const { reportId } = req.params;

    const report = await Report.findOne({ reportId })
      .select(
        "reportId status priority reportedDate incidentDate crimeType location.city"
      )
      .lean();

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    res.json({
      success: true,
      report: {
        reportId: report.reportId,
        status: report.status,
        priority: report.priority,
        reportedDate: report.reportedDate,
        incidentDate: report.incidentDate,
        crimeType: report.crimeType,
        city: report.location.city,
      },
    });
  } catch (error) {
    console.error("Error fetching report status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch report status",
    });
  }
});

// Get crime statistics (public endpoint)
router.get("/stats", async (req, res) => {
  try {
    const stats = await Report.aggregate([
      {
        $group: {
          _id: "$crimeType",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    const totalReports = await Report.countDocuments();
    const recentReports = await Report.countDocuments({
      reportedDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
    });

    res.json({
      success: true,
      stats: {
        totalReports,
        recentReports,
        crimeTypes: stats,
      },
    });
  } catch (error) {
    console.error("Error fetching statistics:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch statistics",
    });
  }
});

// Error handling for file upload
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "File too large. Maximum size is 10MB.",
      });
    }
    if (error.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        success: false,
        message: "Too many files. Maximum 5 files allowed.",
      });
    }
  }

  if (
    error.message ===
    "Invalid file type. Only images, PDFs, and documents are allowed."
  ) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  next(error);
});

module.exports = router;
