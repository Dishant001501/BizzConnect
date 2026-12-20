
const crypto = require("crypto");

const Blog = require("../models/Blog");

const {
    validateCoverUrl,
} = require("../utils/blogImageUtils");

const {
    sanitizeBlogContent,
    getPlainText,
    calculateReadingTime,
} = require("../utils/sanitizeBlogContent");

// ========================================
// HELPER FUNCTIONS
// ========================================

const isValidBlogId = (id) => {
    return /^[a-fA-F0-9]{24}$/.test(id);
};

const escapeRegex = (value) => {
    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );
};

const badRequest = (message) => {

    const error = new Error(message);

    error.status = 400;

    throw error;

};

const isObject = (value) => {

    return (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value)
    );

};

// ========================================
// GENERATE UNIQUE BLOG SLUG
// ========================================

const generateSlug = (title) => {

    const baseSlug = title
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .substring(0, 200)
        .replace(/-+$/g, "");

    const uniqueSuffix = crypto
        .randomBytes(6)
        .toString("hex");

    return `${baseSlug || "blog"}-${uniqueSuffix}`;

};

// ========================================
// VALIDATE HTTPS URL
// ========================================

const isValidHttpsUrl = (value) => {

    try {

        const url = new URL(value);

        return (
            url.protocol === "https:" &&
            Boolean(url.hostname) &&
            !url.username &&
            !url.password
        );

    } catch {

        return false;

    }

};

// ========================================
// VALIDATE TEXT FIELD
// ========================================

const validateText = (
    value,
    field,
    maxLength
) => {

    if (typeof value !== "string") {

        badRequest(`${field} must be a string`);

    }

    const cleanedValue = value.trim();

    if (cleanedValue.length > maxLength) {

        badRequest(
            `${field} must not exceed ${maxLength} characters`
        );

    }

    return cleanedValue;

};

// ========================================
// PREPARE BLOG DATA
// ========================================

const prepareBlogData = (body) => {

    if (!isObject(body)) {

        badRequest("Invalid request body");

    }

    const allowedFields = [

        "title",
        "shortDescription",
        "category",
        "coverImage",
        "coverImageCredit",
        "coverImageAlt",
        "content",
        "author",
        "tags",
        "isFeatured",
        "metaTitle",
        "metaDescription",

    ];

    const textLimits = {

        title: 250,
        shortDescription: 500,
        category: 100,
        coverImage: 2048,
        coverImageCredit: 250,
        coverImageAlt: 250,
        metaTitle: 250,
        metaDescription: 320,

    };

    const updates = {};

    for (const field of Object.keys(body)) {

        if (!allowedFields.includes(field)) {

            badRequest(
                `Field ${field} cannot be edited`
            );

        }

        const value = body[field];

        // ====================================
        // BASIC TEXT FIELDS
        // ====================================

        if (
            Object.prototype.hasOwnProperty.call(
                textLimits,
                field
            )
        ) {

            const cleanedValue = validateText(
                value,
                field,
                textLimits[field]
            );

            // Article title is compulsory.

            if (
                field === "title" &&
                !cleanedValue
            ) {

                badRequest(
                    "Blog title is required"
                );

            }

            // Article category is compulsory.

            if (
                field === "category" &&
                !cleanedValue
            ) {

                badRequest(
                    "Blog category is required"
                );

            }

            // Cover image is compulsory.

            if (field === "coverImage") {

                if (!cleanedValue) {

                    badRequest(
                        "Cover image is required. Please upload an image or enter a valid image URL."
                    );

                }

                if (!isValidHttpsUrl(cleanedValue)) {

                    badRequest(
                        "Cover image must be a valid HTTPS URL"
                    );

                }

            }

            updates[field] = cleanedValue;

        }

        // ====================================
        // SANITIZE ARTICLE CONTENT
        // ====================================

        if (field === "content") {

            const rawContent = validateText(
                value,
                "Article content",
                500000
            );

            const cleanContent =
                sanitizeBlogContent(rawContent);

            if (cleanContent.length > 500000) {

                badRequest(
                    "Article content is too large"
                );

            }

            updates.content = cleanContent;

            updates.readingTime =
                calculateReadingTime(cleanContent);

        }

        // ====================================
        // ORIGINAL AUTHOR DETAILS
        // ====================================

        if (field === "author") {

            if (!isObject(value)) {

                badRequest(
                    "Invalid author information"
                );

            }

            // Legacy fields remain supported
            // for existing blog compatibility.

            const authorLimits = {

                name: 150,
                designation: 150,
                companyName: 150,
                photo: 2048,
                bio: 2000,
                linkedin: 2048,

            };

            for (
                const authorField of Object.keys(value)
            ) {

                if (
                    !Object.prototype.hasOwnProperty.call(
                        authorLimits,
                        authorField
                    )
                ) {

                    badRequest(
                        `Invalid author field: ${authorField}`
                    );

                }

                const cleanedValue = validateText(
                    value[authorField],
                    `Author ${authorField}`,
                    authorLimits[authorField]
                );

                // Author profile photo is optional.

                if (
                    ["photo", "linkedin"].includes(
                        authorField
                    ) &&
                    cleanedValue &&
                    !isValidHttpsUrl(cleanedValue)
                ) {

                    badRequest(
                        `Author ${authorField} must be a valid HTTPS URL`
                    );

                }

                updates[`author.${authorField}`] =
                    cleanedValue;

            }

        }

        // ====================================
        // BLOG TAGS
        // ====================================

        if (field === "tags") {

            if (
                !Array.isArray(value) ||
                value.length > 15
            ) {

                badRequest(
                    "Maximum 15 tags are allowed"
                );

            }

            updates.tags = [

                ...new Set(

                    value
                        .map((tag) =>
                            validateText(
                                tag,
                                "Tag",
                                50
                            )
                        )
                        .filter(Boolean)

                ),

            ];

        }

        // ====================================
        // FEATURED BLOG
        // ====================================

        if (field === "isFeatured") {

            if (typeof value !== "boolean") {

                badRequest(
                    "isFeatured must be true or false"
                );

            }

            updates.isFeatured = value;

        }

    }

    return updates;

};

// ========================================
// APPLY BLOG UPDATES
// ========================================

const applyBlogUpdates = (blog, updates) => {

    for (
        const [field, value] of Object.entries(updates)
    ) {

        blog.set(field, value);

    }

};

// ========================================
// VALIDATE BLOG BASIC INFORMATION
// ========================================

const validateBasicInformation = (blog) => {

    if (!blog.title?.trim()) {

        badRequest(
            "Blog title is required"
        );

    }

    if (!blog.category?.trim()) {

        badRequest(
            "Blog category is required"
        );

    }

};

// ========================================
// VALIDATE REQUIRED COVER IMAGE
// ========================================

const validateRequiredCoverImage = async (blog) => {

    const coverImage = blog.coverImage?.trim();

    // Cover image is compulsory for both
    // saving drafts and publishing articles.

    if (!coverImage) {

        badRequest(
            "Cover image is required. Please upload an image or enter a valid image URL."
        );

    }

    // Validate HTTPS image URL.

    if (!isValidHttpsUrl(coverImage)) {

        badRequest(
            "Cover image must be a valid HTTPS URL"
        );

    }

    // Validate actual image data.
    //
    // Landscape, portrait and square images
    // are accepted.
    //
    // No fixed width or height restriction.
    // No cropping or stretching.

    const started = performance.now();
    await validateCoverUrl(coverImage);
    console.info("Blog cover validation ms", Math.round(performance.now() - started));

};

// ========================================
// VALIDATE BLOG BEFORE PUBLISHING
// ========================================

const validatePublishing = async (blog) => {

    // Validate required article information.

    validateBasicInformation(blog);

    // Article content must not be empty.

    if (
        !blog.content ||
        !getPlainText(blog.content)
    ) {

        badRequest(
            "Article content is required before publishing"
        );

    }

    // Original author name is compulsory.

    if (!blog.author?.name?.trim()) {

        badRequest(
            "Original author name is required before publishing"
        );

    }

    // Author profile photo remains optional.

    if (
        blog.author?.photo?.trim() &&
        !isValidHttpsUrl(blog.author.photo)
    ) {

        badRequest(
            "Author photo must be a valid HTTPS URL"
        );

    }

    // Short description is not required.
    // Cover image is compulsory.

    await validateRequiredCoverImage(blog);

};

// ========================================
// COMMON ERROR HANDLER
// ========================================

const handleBlogError = (
    res,
    error,
    fallbackMessage
) => {

    if (
        error.status === 400 ||
        error.name === "ValidationError" ||
        error.name === "CastError"
    ) {

        return res.status(400).json({

            success: false,

            message: error.message,

        });

    }

    if (error.name === "DocumentNotFoundError") {
        return res.status(409).json({
            success: false,
            message: "Article changed or was removed. Reload before retrying.",
        });
    }

    if (error.code === 11000) {

        return res.status(409).json({

            success: false,

            message:
                "Blog slug already exists. Please try again.",

        });

    }

    console.error(
        "Blog Controller Error:",
        error.message
    );

    return res.status(500).json({

        success: false,

        message: fallbackMessage,

    });

};

// ========================================
// 1. CREATE OR DIRECTLY PUBLISH BLOG
// ========================================

const createBlog = async (req, res) => {

    try {

        // ====================================
        // GET REQUESTED ARTICLE STATUS
        // ====================================

        // Save Draft:
        // POST /blogs?status=draft
        //
        // Publish Article:
        // POST /blogs?status=published
        //
        // Default remains draft.

        const status = req.query.status ?? "draft";

        // Validate requested article status.

        if (
            !["draft", "published"].includes(status)
        ) {

            badRequest(
                "Invalid article status"
            );

        }

        // ====================================
        // PREPARE ARTICLE DATA
        // ====================================

        const updates = prepareBlogData(req.body);

        // Article title is compulsory.

        if (!updates.title) {

            badRequest(
                "Blog title is required"
            );

        }

        // Article category is compulsory.

        if (!updates.category) {

            badRequest(
                "Blog category is required"
            );

        }

        // Create article document.

        const blog = new Blog({

            slug: generateSlug(updates.title),

            status: "draft",

        });

        // Apply sanitized article information.

        applyBlogUpdates(blog, updates);

        // ====================================
        // DIRECT ARTICLE PUBLISHING
        // ====================================

        if (status === "published") {

            // Validate all publishing requirements.
            //
            // Cover image validation executes
            // only once for direct publishing.

            await validatePublishing(blog);

            // Set published status directly.

            blog.status = "published";

            // Store exact publication date.

            blog.publishedAt = new Date();

            // Store administrator information.

            blog.publishedBy = String(
                req.admin._id
            );

        } else {

            // =================================
            // SAVE ARTICLE AS DRAFT
            // =================================

            validateBasicInformation(blog);

            await validateRequiredCoverImage(blog);

            blog.status = "draft";

        }

        // ====================================
        // SINGLE DATABASE SAVE
        // ====================================

        // No separate draft creation followed
        // by another publishing API request.

        await blog.save();

        // ====================================
        // RETURN CORRECT ARTICLE STATUS
        // ====================================

        return res.status(201).json({

            success: true,

            message:
                blog.status === "published"
                    ? "Blog published successfully"
                    : "Blog draft created successfully",

            blog: req.query.compact === "1"
                ? { _id: blog._id, status: blog.status }
                : blog,

        });

    } catch (error) {

        return handleBlogError(
            res,
            error,
            "Unable to save article"
        );

    }

};

// ========================================
// 2. GET ALL BLOGS
// ========================================

const getAllBlogs = async (req, res) => {

    try {

        const {

            search = "",
            status = "all",
            page = "1",
            limit = "10",

        } = req.query;

        const allowedStatuses = [

            "all",
            "draft",
            "published",
            "archived",

        ];

        if (
            typeof search !== "string" ||
            search.length > 100 ||
            !allowedStatuses.includes(status)
        ) {

            badRequest(
                "Invalid search or status filter"
            );

        }

        const pageNumber = Number(page);

        const pageLimit = Number(limit);

        // ====================================
        // VALIDATE PAGINATION
        // ====================================

        if (
            typeof page !== "string" ||
            typeof limit !== "string" ||
            !Number.isInteger(pageNumber) ||
            pageNumber < 1 ||
            pageNumber > 100000 ||
            !Number.isInteger(pageLimit) ||
            pageLimit < 1 ||
            pageLimit > 50
        ) {

            badRequest(
                "Invalid pagination parameters"
            );

        }

        const filter = {};

        // ====================================
        // FILTER BY BLOG STATUS
        // ====================================

        if (status !== "all") {

            filter.status = status;

        }

        // ====================================
        // SEARCH BY TITLE, CATEGORY OR AUTHOR
        // ====================================

        if (search.trim()) {

            const searchRegex = new RegExp(

                escapeRegex(search.trim()),

                "i"

            );

            filter.$or = [

                { title: searchRegex },

                { category: searchRegex },

                { "author.name": searchRegex },

                { "author.companyName": searchRegex },

            ];

        }

        // ====================================
        // PAGINATION
        // ====================================

        const skip =
            (pageNumber - 1) * pageLimit;

        // Execute list and count queries
        // concurrently.

        const [blogs, total] = await Promise.all([

            Blog.find(filter)

                .select(
                    "title slug shortDescription category coverImage author.name author.companyName status readingTime views isFeatured publishedAt createdAt updatedAt"
                )

                .sort({
                    createdAt: -1,
                    _id: -1,
                })

                .skip(skip)

                .limit(pageLimit)

                .lean(),

            Blog.countDocuments(filter),

        ]);

        return res.status(200).json({

            success: true,

            blogs,

            pagination: {

                currentPage: pageNumber,

                limit: pageLimit,

                totalBlogs: total,

                totalPages: Math.ceil(
                    total / pageLimit
                ),

            },

        });

    } catch (error) {

        return handleBlogError(
            res,
            error,
            "Unable to fetch blogs"
        );

    }

};

// ========================================
// 3. GET SINGLE BLOG
// ========================================

const getBlogById = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidBlogId(id)) {

            badRequest(
                "Invalid blog ID"
            );

        }

        const blog = await Blog.findById(id)

            .select("+publishedBy -__v")

            .lean();

        if (!blog) {

            return res.status(404).json({

                success: false,

                message: "Blog not found",

            });

        }

        return res.status(200).json({

            success: true,

            blog,

        });

    } catch (error) {

        return handleBlogError(
            res,
            error,
            "Unable to fetch blog"
        );

    }

};

// ========================================
// 4. UPDATE EXISTING BLOG
// ========================================

const updateBlog = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidBlogId(id)) {

            badRequest(
                "Invalid blog ID"
            );

        }

        if (req.query.publish !== undefined && req.query.publish !== "1") {
            badRequest("Invalid publish option");
        }
        const publish = req.query.publish === "1";

        const updates = prepareBlogData(req.body);

        if (Object.keys(updates).length === 0) {

            badRequest(
                "No blog information provided"
            );

        }

        const blog = await Blog.findById(id);

        if (!blog) {

            return res.status(404).json({

                success: false,

                message: "Blog not found",

            });

        }

        // Apply validated article updates.

        applyBlogUpdates(blog, updates);

        // ====================================
        // VALIDATE UPDATED ARTICLE
        // ====================================

        // An explicit publish request can transition only a current draft.
        if (publish && blog.status !== "draft") {
            return res.status(409).json({
                success: false,
                message: "Article status changed. Reload before publishing.",
            });
        }

        if (publish || blog.status === "published") {
            await validatePublishing(blog);
            if (publish) {
                blog.$where = { status: "draft" };
                blog.status = "published";
                if (!blog.publishedAt) {
                    blog.publishedAt = new Date();
                    blog.publishedBy = String(req.admin._id);
                }
            }
        } else {

            // Draft and archived articles must
            // contain mandatory information.

            validateBasicInformation(blog);

            await validateRequiredCoverImage(blog);

        }

        // ====================================
        // PRESERVE ORIGINAL PUBLICATION DATE
        // ====================================

        // Editing an article does not change
        // its original publishedAt value.

        await blog.save();

        return res.status(200).json({

            success: true,

            message:
                "Blog updated successfully",

            blog: req.query.compact === "1"
                ? { _id: blog._id, status: blog.status }
                : blog,

        });

    } catch (error) {

        return handleBlogError(
            res,
            error,
            "Unable to update blog"
        );

    }

};

// ========================================
// 5. UPDATE BLOG PUBLISHING STATUS
// ========================================

const updateBlogStatus = async (req, res) => {

    try {

        const { id } = req.params;

        const { status } = req.body || {};

        if (!isValidBlogId(id)) {

            badRequest(
                "Invalid blog ID"
            );

        }

        const allowedStatuses = [

            "draft",
            "published",
            "archived",

        ];

        if (!allowedStatuses.includes(status)) {

            badRequest(
                "Invalid blog status"
            );

        }

        const blog = await Blog.findById(id)

            .select("+publishedBy");

        if (!blog) {

            return res.status(404).json({

                success: false,

                message: "Blog not found",

            });

        }

        // ====================================
        // PUBLISH EXISTING ARTICLE
        // ====================================

        if (status === "published") {

            // Validate publication requirements.

            await validatePublishing(blog);

            // Store exact first publication date.
            //
            // Preserve original publishedAt
            // when republishing an article.

            if (!blog.publishedAt) {

                blog.publishedAt = new Date();

                blog.publishedBy = String(
                    req.admin._id
                );

            }

        }

        // ====================================
        // UPDATE ARTICLE STATUS
        // ====================================

        // Unpublish and archive actions remain
        // available even if a cover is unavailable.

        blog.status = status;

        await blog.save();

        const messages = {

            published:
                "Blog published successfully",

            draft:
                "Blog moved to draft successfully",

            archived:
                "Blog archived successfully",

        };

        return res.status(200).json({

            success: true,

            message: messages[status],

            blog,

        });

    } catch (error) {

        return handleBlogError(
            res,
            error,
            "Unable to update blog status"
        );

    }

};

// ========================================
// 6. DELETE BLOG
// ========================================

const deleteBlog = async (req, res) => {

    try {

        const { id } = req.params;

        if (!isValidBlogId(id)) {

            badRequest(
                "Invalid blog ID"
            );

        }

        const blog = await Blog.findByIdAndDelete(id)

            .select("title slug")

            .lean();

        if (!blog) {

            return res.status(404).json({

                success: false,

                message: "Blog not found",

            });

        }

        return res.status(200).json({

            success: true,

            message:
                "Blog deleted successfully",

            deletedBlog: {

                id: blog._id,

                title: blog.title,

                slug: blog.slug,

            },

        });

    } catch (error) {

        return handleBlogError(
            res,
            error,
            "Unable to delete blog"
        );

    }

};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {

    createBlog,

    getAllBlogs,

    getBlogById,

    updateBlog,

    updateBlogStatus,

    deleteBlog,

};
