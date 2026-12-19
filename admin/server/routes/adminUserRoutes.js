
const express = require("express");

const protectAdmin = require("../middleware/adminAuthMiddleware");

const {
  getAllUsers,
  deleteUser,
} = require("../controllers/adminUserController");

const router = express.Router();

// Protect all user management routes
router.use(protectAdmin);

// Get users by role
router.get("/", getAllUsers);

// Delete user and associated data
router.delete("/:id", deleteUser);

module.exports = router;
