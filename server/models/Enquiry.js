
const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required."],
            trim: true,
            minlength: 2,
            maxlength: 100,
        },

        email: {
            type: String,
            required: [true, "Email address is required."],
            trim: true,
            lowercase: true,
            maxlength: 254,
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                "Please provide a valid email address.",
            ],
        },

        subject: {
            type: String,
            required: [true, "Subject is required."],
            trim: true,
            enum: [
                "Sharing a startup story",
                "Press and media",
                "Something else",
            ],
        },

        message: {
            type: String,
            required: [true, "Message is required."],
            trim: true,
            minlength: 10,
            maxlength: 3000,
        },
    },
    {
        timestamps: true,
        collection: "enquiries",
    }
);

// Indexes for admin listing and searching

enquirySchema.index({ createdAt: -1, _id: -1 });
enquirySchema.index({ email: 1 });

module.exports = mongoose.model(
    "Enquiry",
    enquirySchema
);
