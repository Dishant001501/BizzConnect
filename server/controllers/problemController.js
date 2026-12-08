const mongoose = require("mongoose");
const Problem = require("../models/Problem");

// ==========================================
// ALLOWED CATEGORIES
// ==========================================

const allowedCategories = [
    "B2B Services",
    "Fintech & Credit",
    "Logistics & Supply",
    "Agritech & Rural",
    "Healthcare",
    "EV & Climate",
    "Other Sectors"
];

// ==========================================
// CREATE PROBLEM
// ==========================================

const createProblem = async (req, res) => {
    try {
        const { title, description, category, region } = req.body || {};

        // Required fields validation
        if (
            typeof title !== "string" || !title.trim() ||
            typeof description !== "string" || !description.trim() ||
            typeof category !== "string" || !category.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid required fields"
            });
        }

        // Region datatype validation
        if (region !== undefined && typeof region !== "string") {
            return res.status(400).json({
                success: false,
                message: "Region Must be a String"
            });
        }

        // Default region
        const finalRegion = region && region.trim()
            ? region.trim()
            : "Not Specified";

        // Create problem
        const problem = await Problem.create({
            title,
            description,
            category,
            region: finalRegion,
            createdBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Problem Submitted Successfully",
            problem: problem
        });

    } catch (error) {
        console.error("Create Problem Error:", error.name);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Invalid problem data"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// ==========================================
// GET ALL PROBLEMS
// ==========================================

const getAllProblems = async (req, res) => {
    try {

        // Receive query parameters
        const {
            category,
            page = 1,
            limit = 8
        } = req.query;

        // Validate pagination parameter types
        if (
            !["string", "number"].includes(typeof page) ||
            !["string", "number"].includes(typeof limit)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        }

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        // Page validation
        if (
            !Number.isSafeInteger(pageNumber) ||
            pageNumber < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Page must be a positive integer"
            });
        }

        // Limit validation
        if (
            !Number.isSafeInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Limit must be an integer between 1 and 50"
            });
        }

        // Calculate skip
        const skip = (pageNumber - 1) * limitNumber;

        if (!Number.isSafeInteger(skip)) {
            return res.status(400).json({
                success: false,
                message: "Page number is too large"
            });
        }

        // Default filter
        const filter = {
            isActive: true
        };

        // Category filtering
        if (category !== undefined) {

            if (
                typeof category !== "string" ||
                !category.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid category"
                });
            }

            const selectedCategories = category
                .split(",")
                .map(item => item.trim());

            // Validate all selected categories
            if (
                !selectedCategories.every(
                    item => allowedCategories.includes(item)
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid problem category"
                });
            }

            // Multiple category filtering
            filter.category = {
                $in: selectedCategories
            };
        }

        // Count total matching problems
        const totalProblems = await Problem.countDocuments(filter);

        const totalPages = Math.ceil(
            totalProblems / limitNumber
        );

        // Fetch problems with pagination
        const problems = await Problem.find(filter)
            .select("-likedBy -createdBy -__v -isActive")
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limitNumber);

        // Success response
        return res.status(200).json({
            success: true,
            message: "Problems fetched successfully",

            totalProblems: totalProblems,
            totalPages: totalPages,

            currentPage: pageNumber,
            limit: limitNumber,

            hasNextPage: pageNumber < totalPages,
            hasPreviousPage: pageNumber > 1 && totalPages > 0,

            problems: problems
        });

    } catch (error) {
        console.error("Fetch Problems Error:", error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// ==========================================
// LIKE PROBLEM
// ==========================================

const likeProblem = async (req, res) => {
    try {

        // Receive problem ID and user ID
        const problemId = req.params.id;
        const userId = req.user.id;

        // Validate problem ID
        if (!mongoose.isObjectIdOrHexString(problemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid problem ID"
            });
        }

        // Prevent duplicate likes
        const filter = {
            _id: problemId,
            isActive: true,
            likedBy: { $ne: userId }
        };

        // Update object
        const update = {
            $addToSet: {
                likedBy: userId
            },
            $inc: {
                likesCount: 1
            }
        };

        // Atomic database update
        const problem = await Problem.findOneAndUpdate(
            filter,
            update,
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("_id likesCount");

        // Handle no matching document
        if (!problem) {

            const existingProblem = await Problem.findOne({
                _id: problemId,
                isActive: true
            }).select("_id likesCount");

            // Problem not found
            if (!existingProblem) {
                return res.status(404).json({
                    success: false,
                    message: "Problem not found"
                });
            }

            // Problem already liked
            return res.status(200).json({
                success: true,
                message: "Problem already liked",
                problemId: existingProblem._id,
                likesCount: existingProblem.likesCount,
                isLiked: true
            });
        }

        // Success response
        return res.status(200).json({
            success: true,
            message: "Problem liked successfully",
            problemId: problem._id,
            likesCount: problem.likesCount,
            isLiked: true
        });

    } catch (error) {
        console.error("Like Problem Error:", error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// ==========================================
// UNLIKE PROBLEM
// ==========================================

const unlikeProblem = async (req, res) => {
    try {

        // Receive problem ID and user ID
        const problemId = req.params.id;
        const userId = req.user.id;

        // Validate problem ID
        if (!mongoose.isObjectIdOrHexString(problemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid problem ID"
            });
        }

        // Prevent duplicate unlikes and negative count
        const filter = {
            _id: problemId,
            isActive: true,
            likedBy: userId,
            likesCount: { $gt: 0 }
        };

        // Update object
        const update = {
            $pull: {
                likedBy: userId
            },
            $inc: {
                likesCount: -1
            }
        };

        // Atomic database update
        const problem = await Problem.findOneAndUpdate(
            filter,
            update,
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("_id likesCount");

        // Successfully unliked
        if (problem) {
            return res.status(200).json({
                success: true,
                message: "Problem unliked successfully",
                problemId: problem._id,
                likesCount: problem.likesCount,
                isLiked: false
            });
        }

        // Check existing problem
        const existingProblem = await Problem.findOne({
            _id: problemId,
            isActive: true
        }).select("_id likesCount likedBy");

        // Problem not found
        if (!existingProblem) {
            return res.status(404).json({
                success: false,
                message: "Problem not found"
            });
        }

        // Check current user's like status
        const isAlreadyLiked = existingProblem.likedBy.some(
            (id) => id.toString() === userId.toString()
        );

        // Handle duplicate unlike
        if (!isAlreadyLiked) {
            return res.status(200).json({
                success: true,
                message: "Problem already unliked",
                problemId: existingProblem._id,
                likesCount: existingProblem.likesCount,
                isLiked: false
            });
        }

        // Handle database inconsistency
        if (existingProblem.likesCount <= 0) {

            console.error(
                "Problem likes count inconsistency:",
                problemId
            );

            return res.status(409).json({
                success: false,
                message: "Problem likes count is inconsistent"
            });
        }

        // Handle concurrent state change
        return res.status(409).json({
            success: false,
            message: "Problem like state changed. Please try again"
        });

    } catch (error) {
        console.error("Unlike Problem Error:", error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// ==========================================
// GET TOP 10 MOST LIKED PROBLEMS
// ==========================================

const getTopProblems = async (req, res) => {
    try {

        // Fetch active problems
        const problems = await Problem.find({
            isActive: true
        })
            .select("-likedBy -createdBy -__v -isActive")

            // Highest likes first, newest first on tie
            .sort({
                likesCount: -1,
                createdAt: -1,
                _id: -1
            })

            .limit(10)
            .lean();

        // Assign rank to each problem
        const rankedProblems = problems.map(
            (problem, index) => ({
                ...problem,
                rank: index + 1
            })
        );

        return res.status(200).json({
            success: true,
            message: "Top problems fetched successfully",
            totalProblems: rankedProblems.length,
            problems: rankedProblems
        });

    } catch (error) {
        console.error("Fetch Top Problems Error:", error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// ==========================================
// GET CURRENT USER'S LIKED PROBLEMS
// ==========================================

const getMyLikedProblems = async (req, res) => {
    try {

        // Receive authenticated user ID
        const userId = req.user.id;

        // Fetch current user's liked problems
        const likedProblems = await Problem.find({
            isActive: true,
            likedBy: userId
        })
            .select("_id")
            .lean();

        // Convert problem IDs into strings
        const likedProblemIds = likedProblems.map(
            (problem) => problem._id.toString()
        );

        // Success response
        return res.status(200).json({
            success: true,
            message: "Liked problems fetched successfully",
            likedProblemIds: likedProblemIds
        });

    } catch (error) {
        console.error("Fetch My Likes Error:", error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// ==========================================
// GET PROBLEM CATEGORY COUNTS
// ==========================================

const getCategoryCounts = async (req, res) => {
    try {

        // ======================================
        // COUNT ACTIVE PROBLEMS BY CATEGORY
        // ======================================

        const categoryData = await Problem.aggregate([

            // Filter active problems
            {
                $match: {
                    isActive: true
                }
            },

            // Group problems by category
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            }
        ]);

        // ======================================
        // INITIALIZE ALL CATEGORIES WITH ZERO
        // ======================================

        const categoryCounts = {};

        allowedCategories.forEach((category) => {
            categoryCounts[category] = 0;
        });

        // ======================================
        // ASSIGN ACTUAL DATABASE COUNTS
        // ======================================

        categoryData.forEach((item) => {
            if (allowedCategories.includes(item._id)) {
                categoryCounts[item._id] = item.count;
            }
        });

        // ======================================
        // CALCULATE TOTAL ACTIVE PROBLEMS
        // ======================================

        const totalProblems = categoryData.reduce(
            (total, item) => total + item.count,
            0
        );

        // ======================================
        // SUCCESS RESPONSE
        // ======================================

        return res.status(200).json({
            success: true,
            message: "Category counts fetched successfully",
            totalProblems: totalProblems,
            categoryCounts: categoryCounts
        });

    } catch (error) {
        console.error("Fetch Category Counts Error:", error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
    createProblem,
    getAllProblems,
    likeProblem,
    unlikeProblem,
    getTopProblems,
    getMyLikedProblems,
    getCategoryCounts
};