const mongoose = require("mongoose");

// ==========================================
// URL VALIDATION
// ==========================================

const isValidUrl = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

// ==========================================
// PRIVATE VERIFICATION CONTACT
// ==========================================

const verificationContactSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: 100,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [
        /^[6-9]\d{9}$/,
        "Please enter a valid 10-digit Indian mobile number",
      ],
    },

    email: {
      type: String,
      required: [true, "Work email is required"],
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ],
    },
  },
  {
    _id: false,
  }
);

// ==========================================
// BUSINESS SCHEMA
// ==========================================

const businessSchema = new mongoose.Schema(
  {
    // ======================================
    // OWNER REFERENCE
    // ======================================

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      select: false,
    },

    // ======================================
    // 1. BUSINESS IDENTITY
    // ======================================

    businessName: {
      type: String,
      required: [true, "Business name is required"],
      trim: true,
      maxlength: 100,
    },

    businessType: {
      type: String,
      required: true,
      enum: [
        "Product Based",
        "Service Based",
        "Product and Service Based",
        "Other",
      ],
    },

    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      maxlength: 100,
    },

    shortDescription: {
      type: String,
      required: [true, "Business description is required"],
      trim: true,
      maxlength: [
        80,
        "Business description cannot exceed 80 characters",
      ],
    },

    initials: {
      type: String,
      uppercase: true,
      trim: true,
      maxlength: 2,
      default: "",
    },

    // ======================================
    // 2. PRIVATE VERIFICATION CONTACT
    // ======================================

    verificationContact: {
      type: verificationContactSchema,
      required: true,
      select: false,
    },

    // ======================================
    // 3. BUSINESS LINKS AND LOGO
    // ======================================

    website: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2048,
      validate: {
        validator: isValidUrl,
        message: "Please enter a valid website URL",
      },
    },

    instagramHandle: {
      type: String,
      trim: true,
      default: "",
      maxlength: 31,
      match: [
        /^(?:@?[a-zA-Z0-9._]{1,30})?$/,
        "Please enter a valid Instagram handle",
      ],
    },

    logo: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2048,
      validate: {
        validator: isValidUrl,
        message: "Invalid business logo URL",
      },
    },

    // ======================================
    // 4. ADMIN APPROVAL SYSTEM
    // ======================================

    approvalStatus: {
      type: String,
      enum: [
        "pending",
        "approved",
        "rejected",
      ],
      default: "pending",
      required: true,
    },

    approvedBy: {
      type: String,
      ref: "Admin",
      trim: true,
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    // ======================================
    // 5. SYSTEM MANAGED FIELDS
    // ======================================

    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Business must be activated by admin

    isActive: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,

    toJSON: {
      transform: function (doc, ret) {
        delete ret.owner;
        delete ret.verificationContact;
        delete ret.__v;

        return ret;
      },
    },
  }
);

// ==========================================
// AUTOMATIC BUSINESS INITIALS
// ==========================================

businessSchema.pre("validate", function () {
  if (!this.businessName) return;

  const words = this.businessName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return;

  if (words.length >= 2) {
    this.initials = (
      words[0].charAt(0) +
      words[1].charAt(0)
    ).toUpperCase();
  } else {
    this.initials = words[0]
      .substring(0, 2)
      .toUpperCase();
  }

  // Normalize Instagram username

  if (this.instagramHandle) {
    this.instagramHandle =
      "@" + this.instagramHandle.replace(/^@/, "");
  }
});

// ==========================================
// DATABASE INDEXES
// ==========================================

businessSchema.index({ city: 1 });

businessSchema.index({ businessType: 1 });

businessSchema.index({ createdAt: -1 });

businessSchema.index({ views: -1 });

// Approval and public visibility index

businessSchema.index({
  approvalStatus: 1,
  isActive: 1,
  createdAt: -1,
});

// ==========================================
// EXPORT MODEL
// ==========================================

module.exports = mongoose.model(
  "Business",
  businessSchema
);