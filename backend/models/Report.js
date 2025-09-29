const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    // Anonymous identifier - no personal information
    reportId: {
      type: String,
      unique: true,
      required: true,
      default: () => require("uuid").v4(),
    },

    // Crime details
    crimeType: {
      type: String,
      required: true,
      enum: [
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
      ],
    },

    description: {
      type: String,
      required: true,
      maxlength: 5000,
    },

    // Location information
    location: {
      address: {
        type: String,
        required: true,
        maxlength: 500,
      },
      city: {
        type: String,
        required: true,
        maxlength: 100,
      },
      state: {
        type: String,
        required: true,
        maxlength: 100,
      },
      zipCode: {
        type: String,
        maxlength: 20,
      },
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
    },

    // Date and time
    incidentDate: {
      type: Date,
      required: true,
    },

    reportedDate: {
      type: Date,
      default: Date.now,
    },

    // Status tracking
    status: {
      type: String,
      enum: ["pending", "under_review", "investigating", "resolved", "closed"],
      default: "pending",
    },

    // Priority level
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    // Additional information
    additionalInfo: {
      witnesses: {
        type: String,
        maxlength: 1000,
      },
      evidence: {
        type: String,
        maxlength: 1000,
      },
      suspectDescription: {
        type: String,
        maxlength: 1000,
      },
    },

    // File attachments (if any)
    attachments: [
      {
        filename: String,
        originalName: String,
        mimeType: String,
        size: Number,
        uploadDate: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Admin notes (not visible to public)
    adminNotes: [
      {
        note: String,
        addedBy: String,
        addedDate: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Contact preferences (optional)
    contactPreferences: {
      allowFollowUp: {
        type: Boolean,
        default: false,
      },
      preferredContactMethod: {
        type: String,
        enum: ["email", "phone", "none"],
        default: "none",
      },
      contactInfo: {
        type: String,
        maxlength: 200,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
reportSchema.index({ reportId: 1 });
reportSchema.index({ crimeType: 1 });
reportSchema.index({ status: 1 });
reportSchema.index({ incidentDate: -1 });
reportSchema.index({ reportedDate: -1 });
reportSchema.index({ "location.city": 1 });

// Virtual for formatted incident date
reportSchema.virtual("formattedIncidentDate").get(function () {
  return this.incidentDate.toLocaleDateString();
});

// Ensure virtual fields are serialized
reportSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Report", reportSchema);

