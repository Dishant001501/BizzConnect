const mongoose = require("mongoose");

// ========================================
// AUTHOR SCHEMA
// ========================================

const authorSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            trim: true,
            maxlength: 150,
            default: "",
        },

        designation: {
            type: String,
            trim: true,
            maxlength: 150,
            default: "",
        },

        companyName: {
            type: String,
            trim: true,
            maxlength: 150,
            default: "",
        },

        photo: {
            type: String,
            trim: true,
            maxlength: 2048,
            default: "",
        },

        bio: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: "",
        },

        linkedin: {
            type: String,
            trim: true,
            maxlength: 2048,
            default: "",
        },
    },
    {
        _id: false,
    }
);

// ========================================
// BLOG SCHEMA
// ========================================

const blogSchema = new mongoose.Schema(
    {
        // ====================================
        // BASIC BLOG INFORMATION
        // ====================================

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 250,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 300,
            match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        },

        shortDescription: {
            type: String,
            trim: true,
            maxlength: 500,
            default: "",
        },

        category: {
            type: String,
            trim: true,
            maxlength: 100,
            default: "",
        },

        // ====================================
        // COVER IMAGE
        // ====================================

        coverImage: {
            type: String,
            trim: true,
            maxlength: 2048,
            default: "",
        },

        coverImageCredit: {
            type: String,
            trim: true,
            maxlength: 250,
            default: "",
        },

        coverImageAlt: {
            type: String,
            trim: true,
            maxlength: 250,
            default: "",
        },

        // ====================================
        // RICH TEXT ARTICLE CONTENT
        // ====================================

        content: {
            type: String,
            maxlength: 500000,
            default: "",
        },

        // ====================================
        // ORIGINAL AUTHOR INFORMATION
        // ====================================

        author: {
            type: authorSchema,
            default: () => ({}),
        },

        // ====================================
        // BLOG TAGS
        // ====================================

        tags: {
            type: [
                {
                    type: String,
                    trim: true,
                    maxlength: 50,
                },
            ],
            default: [],
            validate: {
                validator: (tags) => tags.length <= 15,
                message: "Maximum 15 tags are allowed",
            },
        },

        // ====================================
        // PUBLISHING INFORMATION
        // ====================================

        status: {
            type: String,
            enum: ["draft", "published", "archived"],
            default: "draft",
        },

        publishedBy: {
            type: String,
            default: null,
            select: false,
        },

        publishedAt: {
            type: Date,
            default: null,
        },

        // ====================================
        // BLOG STATISTICS
        // ====================================

        readingTime: {
            type: Number,
            default: 0,
            min: 0,
        },

        views: {
            type: Number,
            default: 0,
            min: 0,
        },

        // ====================================
        // FEATURED BLOG
        // ====================================

        isFeatured: {
            type: Boolean,
            default: false,
        },

        // ====================================
        // SEO INFORMATION
        // ====================================

        metaTitle: {
            type: String,
            trim: true,
            maxlength: 250,
            default: "",
        },

        metaDescription: {
            type: String,
            trim: true,
            maxlength: 320,
            default: "",
        },
    },
    {
        timestamps: true,
        collection: "blogs",
    }
);

// ========================================
// DATABASE INDEXES
// ========================================

blogSchema.index({
    status: 1,
    publishedAt: -1,
    _id: -1,
});

blogSchema.index({
    status: 1,
    category: 1,
    publishedAt: -1,
});

blogSchema.index({
    status: 1,
    isFeatured: 1,
    publishedAt: -1,
});

// ========================================
// EXPORT MODEL
// ========================================

module.exports =
    mongoose.models.Blog ||
    mongoose.model("Blog", blogSchema);