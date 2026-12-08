const express = require("express");
const router = express.Router();

// ==========================================
// IMPORT CONTROLLERS
// ==========================================

const {
    createProblem,
    getAllProblems,
    likeProblem,
    unlikeProblem,
    getTopProblems,
    getMyLikedProblems,
    getCategoryCounts
} = require("../controllers/problemController");

// ==========================================
// IMPORT AUTH MIDDLEWARE
// ==========================================

const { protect } = require("../middleware/authMiddleware");

// ==========================================
// CREATE PROBLEM - PROTECTED
// ==========================================

router.post("/", protect, createProblem);

// ==========================================
// GET ALL PROBLEMS - PUBLIC
// ==========================================

router.get("/", getAllProblems);

// ==========================================
// GET TOP 10 PROBLEMS - PUBLIC
// ==========================================

router.get("/top", getTopProblems);

// ==========================================
// GET CURRENT USER'S LIKED PROBLEMS - PROTECTED
// ==========================================

router.get("/my-likes", protect, getMyLikedProblems);

// ==========================================
// GET CATEGORY COUNTS - PUBLIC
// ==========================================

router.get("/category-counts", getCategoryCounts);

// ==========================================
// LIKE PROBLEM - PROTECTED
// ==========================================

router.put("/:id/like", protect, likeProblem);

// ==========================================
// UNLIKE PROBLEM - PROTECTED
// ==========================================

router.delete("/:id/like", protect, unlikeProblem);

// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;