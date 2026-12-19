
const express = require("express");

const protectAdmin = require("../middleware/adminAuthMiddleware");

const {
    getAllEnquiries,
} = require("../controllers/adminEnquiryController");

const router = express.Router();

// Admin authentication required

router.use(protectAdmin);

// Fetch all enquiries

router.get("/", getAllEnquiries);

module.exports = router;
