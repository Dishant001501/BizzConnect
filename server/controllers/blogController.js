const Blog = require("../models/Blog");

// ========================================
// HELPER FUNCTIONS
// ========================================

const escapeRegex = (value) => {

    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );

};

// ========================================
// PUBLIC BLOG CARD FIELDS
// ========================================

const blogCardFields = [

    "title",
    "slug",
    "shortDescription",
    "category",
    "coverImage",
    "coverImageAlt",
    "coverImageCredit",
    "author.name",
    "author.designation",
    "author.companyName",
    "author.photo",
    "tags",
    "readingTime",
    "views",
    "isFeatured",
    "publishedAt",

].join(" ");

// ========================================
// 1. GET ALL PUBLISHED BLOGS
// ========================================

const getPublishedBlogs = async (req, res) => {

    try {

        const {

            search = "",
            category = "all",
            featured = "all",
            page = "1",
            limit = "12",

        } = req.query;

        // ====================================
        // VALIDATE SEARCH AND FILTERS
        // ====================================

        if (
            typeof search !== "string" ||
            search.length > 100 ||
            typeof category !== "string" ||
            category.length > 100 ||
            !["all", "true", "false"].includes(featured)
        ) {

            return res.status(400).json({

                success: false,

                message: "Invalid blog filters",

            });

        }

        // ====================================
        // VALIDATE PAGINATION
        // ====================================

        const pageNumber = Number(page);

        const pageLimit = Number(limit);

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

            return res.status(400).json({

                success: false,

                message: "Invalid pagination parameters",

            });

        }

        // ====================================
        // ONLY PUBLISHED BLOGS ARE PUBLIC
        // ====================================

        const filter = {

            status: "published",

            publishedAt: {
                $ne: null,
                $lte: new Date(),
            },

        };

        // ====================================
        // CATEGORY FILTER
        // ====================================

        if (
            category.trim() &&
            category !== "all"
        ) {

            filter.category = category.trim();

        }

        // ====================================
        // FEATURED BLOG FILTER
        // ====================================

        if (featured === "true") {

            filter.isFeatured = true;

        }

        if (featured === "false") {

            filter.isFeatured = false;

        }

        // ====================================
        // SEARCH BLOGS
        // ====================================

        if (search.trim()) {

            const searchRegex = new RegExp(

                escapeRegex(search.trim()),

                "i"

            );

            filter.$or = [

                { title: searchRegex },

                { shortDescription: searchRegex },

                { category: searchRegex },

                { "author.name": searchRegex },

                { tags: searchRegex },

            ];

        }

        // ====================================
        // PAGINATION
        // ====================================

        const skip =
            (pageNumber - 1) * pageLimit;

        // ====================================
        // FETCH BLOGS
        // ====================================

        const [blogs, total] = await Promise.all([

            Blog.find(filter)

                .select(blogCardFields)

                .sort({

                    publishedAt: -1,

                    _id: -1,

                })

                .skip(skip)

                .limit(pageLimit)

                .lean(),

            Blog.countDocuments(filter),

        ]);

        // ====================================
        // SUCCESS RESPONSE
        // ====================================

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

        console.error(

            "Get Published Blogs Error:",

            error.message

        );

        return res.status(500).json({

            success: false,

            message: "Unable to fetch blogs",

        });

    }

};

// ========================================
// 2. GET SINGLE PUBLISHED BLOG BY SLUG
// ========================================

const getBlogBySlug = async (req, res) => {

    try {

        const { slug } = req.params;

        // ====================================
        // VALIDATE BLOG SLUG
        // ====================================

        if (
            typeof slug !== "string" ||
            slug.length > 300 ||
            !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
        ) {

            return res.status(400).json({

                success: false,

                message: "Invalid blog URL",

            });

        }

        // ====================================
        // FETCH PUBLISHED BLOG ONLY
        // ====================================

        const blog = await Blog.findOne({

            slug,

            status: "published",

            publishedAt: {
                $ne: null,
                $lte: new Date(),
            },

        })

            .select(

                "title slug shortDescription category coverImage coverImageCredit coverImageAlt content author tags readingTime views isFeatured metaTitle metaDescription publishedAt"

            )

            .lean();

        // ====================================
        // BLOG NOT FOUND
        // ====================================

        if (!blog) {

            return res.status(404).json({

                success: false,

                message: "Blog not found",

            });

        }

        // ====================================
        // SUCCESS RESPONSE
        // ====================================

        return res.status(200).json({

            success: true,

            blog,

        });

    } catch (error) {

        console.error(

            "Get Blog Details Error:",

            error.message

        );

        return res.status(500).json({

            success: false,

            message: "Unable to fetch blog details",

        });

    }

};

// ========================================
// 3. GET PUBLISHED BLOG CATEGORIES
// ========================================

const getBlogCategories = async (req, res) => {

    try {

        const categories = await Blog.distinct(

            "category",

            {

                status: "published",

                publishedAt: {
                    $ne: null,
                    $lte: new Date(),
                },

                category: {
                    $nin: ["", null],
                },

            }

        );

        return res.status(200).json({

            success: true,

            categories: categories

                .filter(
                    (category) =>
                        typeof category === "string" &&
                        category.trim()
                )

                .sort((a, b) =>
                    a.localeCompare(b)
                ),

        });

    } catch (error) {

        console.error(

            "Get Blog Categories Error:",

            error.message

        );

        return res.status(500).json({

            success: false,

            message: "Unable to fetch blog categories",

        });

    }

};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {

    getPublishedBlogs,

    getBlogBySlug,

    getBlogCategories,

};