const express = require("express");

const {
    getDashboardStats,
} = require("../controllers/adminDashboardController");

const protectAdmin = require(
    "../middleware/adminAuthMiddleware"
);

const router = express.Router();

// PREVENT DASHBOARD DATA CACHING

router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

// PROTECT ALL DASHBOARD ROUTES

router.use(protectAdmin);

// GET DASHBOARD STATISTICS

router.get("/stats", getDashboardStats);

module.exports = router;