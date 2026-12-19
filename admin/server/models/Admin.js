const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            default: "primary-admin",
            enum: ["primary-admin"],
            immutable: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            minlength: 3,
            maxlength: 80,
        },

        passwordHash: {
            type: String,
            required: true,
            select: false,
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        lastLogin: {
            type: Date,
            default: null,
        },
    },

    {
        timestamps: true,
        collection: "admins",
    }
);

module.exports = mongoose.model("Admin", adminSchema);