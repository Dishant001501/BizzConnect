
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: String,

    role: {
      type: String,
      enum: ["user", "businessOwner"],
      default: "user",
    },

    businessName: String,
    businessType: String,

    isActive: {
      type: Boolean,
      default: true,
    },

    password: {
      type: String,
      select: false,
    },

    googleId: {
      type: String,
      select: false,
    },

    resetPasswordToken: {
      type: String,
      select: false,
    },

    resetPasswordExpires: {
      type: Date,
      select: false,
    },

    tokenVersion: {
      type: Number,
      select: false,
    },
  },
  {
    timestamps: true,
    collection: "users",
    autoIndex: false,
  }
);

module.exports = mongoose.model("User", userSchema);
