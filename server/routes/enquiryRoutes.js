
const express = require("express");
const rateLimit = require("express-rate-limit");

const {
    submitEnquiry,
} = require("../controllers/enquiryController");

const router = express.Router();

// ========================================
// ENQUIRY SPAM PROTECTION
// ========================================

const enquiryLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message:
            "Too many enquiries. Please try again after 15 minutes.",
    },
});

// ========================================
// PUBLIC ENQUIRY ROUTE
// ========================================

router.post(
    "/",
    enquiryLimiter,
    submitEnquiry
);

module.exports = router;
