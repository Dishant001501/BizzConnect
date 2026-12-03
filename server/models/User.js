const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // ========================================
    // BASIC USER INFORMATION
    // ========================================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // ========================================
    // PASSWORD AUTHENTICATION
    // ========================================

    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      select: false,
    },

    // ========================================
    // GOOGLE AUTHENTICATION
    // ========================================

    googleId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      select: false,
    },

    // ========================================
    // USER ROLE
    // ========================================

    role: {
      type: String,
      enum: ["user", "businessOwner"],
      default: "user",
    },

    // ========================================
    // BUSINESS OWNER INFORMATION
    // ========================================

    businessName: {
      type: String,
      trim: true,
      maxlength: 100,
      required: [
        function () {
          return this.role === "businessOwner";
        },
        "Business name is required for business owners",
      ],
    },

    businessType: {
      type: String,
      enum: [
        "Product Based",
        "Service Based",
        "Product and Service Based",
        "Other",
      ],
      required: [
        function () {
          return this.role === "businessOwner";
        },
        "Business type is required for business owners",
      ],
    },

    // ========================================
    // FORGOT PASSWORD / RESET PASSWORD
    // ========================================

    resetPasswordToken: {
      type: String,
      select: false,
    },

    resetPasswordExpires: {
      type: Date,
      select: false,
    },

    // ========================================
    // SESSION SECURITY
    // ========================================

    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ========================================
    // ACCOUNT STATUS
    // ========================================

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);