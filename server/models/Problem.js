const mongoose = require("mongoose");

// ========================================
// PROBLEM SCHEMA
// ========================================

const problemSchema = new mongoose.Schema(
    {
        // ========================================
        // PROBLEM INFORMATION
        // ========================================

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 180,
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000,
        },

        category: {
            type: String,
            required: true,
            trim: true,
            enum: [
                "B2B Services",
                "Fintech & Credit",
                "Logistics & Supply",
                "Agritech & Rural",
                "Healthcare",
                "EV & Climate",
                "Other Sectors",
            ],
        },

        region: {
            type: String,
            required: false,
            trim: true,
            maxlength: 100,
            default: "Not Specified",
        },

        // ========================================
        // PROBLEM CREATOR
        // ========================================

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // ========================================
        // LIKES SYSTEM
        // ========================================

        likedBy: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],

        likesCount: {
            type: Number,
            default: 0,
            min: 0,
        },

        // ========================================
        // ADMIN APPROVAL SYSTEM
        // ========================================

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

        // ========================================
        // PUBLIC VISIBILITY
        // ========================================

        isActive: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// ========================================
// DATABASE INDEXES
// ========================================

problemSchema.index({
    approvalStatus: 1,
    isActive: 1,
    createdAt: -1,
});

problemSchema.index({
    approvalStatus: 1,
    isActive: 1,
    likesCount: -1,
    createdAt: -1,
});

problemSchema.index({
    approvalStatus: 1,
    isActive: 1,
    category: 1,
    createdAt: -1,
});

// ========================================
// EXPORT MODEL
// ========================================

const Problem = mongoose.model(
    "Problem",
    problemSchema
);

module.exports = Problem;