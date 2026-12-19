const express = require("express");

const {
    getPublishedBlogs,
    getBlogBySlug,
    getBlogCategories,
} = require("../controllers/blogController");

const router = express.Router();

// ========================================
// PREVENT RESPONSE CACHING
// ========================================

router.use((req, res, next) => {

    res.set("Cache-Control", "no-store");

    next();

});

// ========================================
// GET ALL PUBLISHED BLOGS
// ========================================

router.get("/", getPublishedBlogs);

// ========================================
// GET BLOG CATEGORIES
// ========================================

router.get("/categories", getBlogCategories);

// ========================================
// GET INDIVIDUAL BLOG BY SLUG
// ========================================

router.get("/:slug", getBlogBySlug);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;