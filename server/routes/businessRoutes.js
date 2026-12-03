const express = require("express");

const {
  createBusiness,
  getAllBusinesses,
  getMyBusiness,
  getBusinessById,
  updateBusiness,
  deleteBusiness,
} = require("../controllers/businessController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// PUBLIC ROUTES
// ==========================================

// Get all active businesses
router.get("/", getAllBusinesses);

// ==========================================
// BUSINESS OWNER ROUTES
// ==========================================

// Create a business listing
router.post(
  "/",
  protect,
  authorizeRoles("businessOwner"),
  createBusiness
);

// Get logged-in owner's business
router.get(
  "/my-business",
  protect,
  authorizeRoles("businessOwner"),
  getMyBusiness
);

// ==========================================
// INDIVIDUAL BUSINESS ROUTES
// ==========================================

// Get public business profile
router.get("/:id", getBusinessById);

// Update own business
router.put(
  "/:id",
  protect,
  authorizeRoles("businessOwner"),
  updateBusiness
);

// Delete own business
router.delete(
  "/:id",
  protect,
  authorizeRoles("businessOwner"),
  deleteBusiness
);

module.exports = router;