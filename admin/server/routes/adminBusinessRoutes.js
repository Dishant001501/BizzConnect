const express = require("express");

const {
    getAllBusinesses,
    getBusinessById,
    approveBusiness,
    rejectBusiness,
    updateBusiness,
    updateBusinessStatus,
    deleteBusiness,
} = require("../controllers/adminBusinessController");

const protectAdmin = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// ========================================
// PREVENT RESPONSE CACHING
// ========================================

router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

// ========================================
// PROTECT ALL BUSINESS ROUTES
// ========================================

router.use(protectAdmin);

// ========================================
// GET ALL BUSINESSES
// ========================================

router.get("/", getAllBusinesses);

// ========================================
// GET SINGLE BUSINESS
// ========================================

router.get("/:id", getBusinessById);

// ========================================
// APPROVE BUSINESS
// ========================================

router.patch("/:id/approve", approveBusiness);

// ========================================
// REJECT BUSINESS
// ========================================

router.patch("/:id/reject", rejectBusiness);

// ========================================
// ACTIVATE / DEACTIVATE BUSINESS
// ========================================

router.patch("/:id/status", updateBusinessStatus);

// ========================================
// UPDATE BUSINESS INFORMATION
// ========================================

router.put("/:id", updateBusiness);

// ========================================
// DELETE BUSINESS
// ========================================

router.delete("/:id", deleteBusiness);

module.exports = router;