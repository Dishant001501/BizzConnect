const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
    loginAdmin,
    getAdminProfile,
} = require("../controllers/adminAuthController");

const protectAdmin = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// ========================================
// PREVENT AUTH RESPONSE CACHING
// ========================================

router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

// ========================================
// ADMIN LOGIN RATE LIMITER
// ========================================

const adminLoginLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: true,

    legacyHeaders: false,

    skipSuccessfulRequests: true,

    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes.",
    },

});

// ========================================
// ADMIN LOGIN ROUTE
// ========================================

router.post(
    "/login",
    adminLoginLimiter,
    loginAdmin
);

// ========================================
// PROTECTED ADMIN PROFILE ROUTE
// ========================================

router.get(
    "/me",
    protectAdmin,
    getAdminProfile
);

module.exports = router;