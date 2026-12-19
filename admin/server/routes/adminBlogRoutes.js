
const express = require("express");

const {
    rateLimit,
} = require("express-rate-limit");

const {
    createBlog,
    getAllBlogs,
    getBlogById,
    updateBlog,
    updateBlogStatus,
    deleteBlog,
} = require("../controllers/adminBlogController");

const {
    receiveBlogImage,
    uploadBlogImage,
} = require("../controllers/blogImageController");

const protectAdmin = require(
    "../middleware/adminAuthMiddleware"
);

const router = express.Router();

// ========================================
// IMAGE UPLOAD RATE LIMIT
// ========================================

const imageUploadLimiter = rateLimit({

    windowMs: 60 * 1000,

    limit: 20,

    standardHeaders: true,

    legacyHeaders: false,

    message: {

        success: false,

        message:
            "Too many image uploads. Please try again later.",

    },

});

// ========================================
// PREVENT RESPONSE CACHING
// ========================================

router.use((req, res, next) => {

    res.set("Cache-Control", "no-store");

    next();

});

// ========================================
// PROTECT ALL ADMIN BLOG ROUTES
// ========================================

router.use(protectAdmin);

// ========================================
// UPLOAD BLOG COVER / AUTHOR IMAGE
// ========================================

router.post(
    "/images",
    imageUploadLimiter,
    receiveBlogImage,
    uploadBlogImage
);

// ========================================
// GET ALL BLOGS
// ========================================

router.get("/", getAllBlogs);

// ========================================
// CREATE NEW BLOG DRAFT
// ========================================

router.post("/", createBlog);

// ========================================
// GET SINGLE BLOG
// ========================================

router.get("/:id", getBlogById);

// ========================================
// UPDATE BLOG INFORMATION
// ========================================

router.put("/:id", updateBlog);

// ========================================
// PUBLISH / UNPUBLISH / ARCHIVE BLOG
// ========================================

router.patch("/:id/status", updateBlogStatus);

// ========================================
// DELETE BLOG
// ========================================

router.delete("/:id", deleteBlog);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;
