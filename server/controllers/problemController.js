const mongoose = require("mongoose");
const Problem = require("../models/Problem");

// ==========================================
// PUBLIC PROBLEM VISIBILITY FILTER
// ==========================================

const publicProblemFilter = {
    approvalStatus: "approved",
    isActive: true,
};

// Only return public information.

const publicFields =
    "_id title description category region likesCount createdAt updatedAt";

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
    "Other Sectors",
];

// ==========================================
// 1. CREATE PROBLEM
// ==========================================

const createProblem = async (req, res) => {
    try {

        const {
            title,
            description,
            category,
            region,
        } = req.body || {};

        // Validate required fields

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof description !== "string" ||
            !description.trim() ||
            typeof category !== "string" ||
            !category.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid required fields",
            });
        }

        // Validate region

        if (
            region !== undefined &&
            typeof region !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Region must be a string",
            });
        }

        // Default region

        const finalRegion =
            region && region.trim()
                ? region.trim()
                : "Not Specified";

        // ======================================
        // CREATE PENDING PROBLEM
        // ======================================

        const problem = await Problem.create({

            title,

            description,

            category,

            region: finalRegion,

            createdBy: req.user.id,

            likesCount: 0,

            approvalStatus: "pending",

            approvedBy: null,

            approvedAt: null,

            rejectionReason: "",

            isActive: false,

        });

        // Success response

        return res.status(201).json({

            success: true,

            message:
                "Problem submitted successfully. Pending admin approval.",

            problem: {
                _id: problem._id,
                title: problem.title,
                approvalStatus: problem.approvalStatus,
                isActive: problem.isActive,
            },

        });

    } catch (error) {

        console.error(
            "Create Problem Error:",
            error.name
        );

        if (error.name === "ValidationError") {

            return res.status(400).json({
                success: false,
                message: "Invalid problem data",
            });

        }

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });

    }
};

// ==========================================
// 2. GET ALL PUBLIC PROBLEMS
// ==========================================

const getAllProblems = async (req, res) => {
    try {

        const {
            category,
            page = 1,
            limit = 8,
        } = req.query;

        // Validate pagination parameter types

        if (
            !["string", "number"].includes(typeof page) ||
            !["string", "number"].includes(typeof limit)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters",
            });
        }

        const pageNumber = Number(page);

        const limitNumber = Number(limit);

        // Validate page number

        if (
            !Number.isSafeInteger(pageNumber) ||
            pageNumber < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Page must be a positive integer",
            });
        }

        // Validate limit

        if (
            !Number.isSafeInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 50
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Limit must be an integer between 1 and 50",
            });
        }

        const skip = (pageNumber - 1) * limitNumber;

        if (!Number.isSafeInteger(skip)) {

            return res.status(400).json({
                success: false,
                message: "Page number is too large",
            });

        }

        // ======================================
        // APPROVED AND ACTIVE PROBLEMS ONLY
        // ======================================

        const filter = {
            ...publicProblemFilter,
        };

        // Category filtering

        if (category !== undefined) {

            if (
                typeof category !== "string" ||
                !category.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid category",
                });
            }

            const selectedCategories = category
                .split(",")
                .map((item) => item.trim());

            // Validate selected categories

            if (
                !selectedCategories.every(
                    (item) =>
                        allowedCategories.includes(item)
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid problem category",
                });
            }

            filter.category = {
                $in: selectedCategories,
            };

        }

        // Fetch matching count and records

        const totalProblems =
            await Problem.countDocuments(filter);

        const totalPages = Math.ceil(
            totalProblems / limitNumber
        );

        const problems = await Problem.find(filter)

            .select(publicFields)

            .sort({
                createdAt: -1,
                _id: -1,
            })

            .skip(skip)

            .limit(limitNumber)

            .lean();

        // Success response

        return res.status(200).json({

            success: true,

            message: "Problems fetched successfully",

            totalProblems,

            totalPages,

            currentPage: pageNumber,

            limit: limitNumber,

            hasNextPage: pageNumber < totalPages,

            hasPreviousPage:
                pageNumber > 1 && totalPages > 0,

            problems,

        });

    } catch (error) {

        console.error(
            "Fetch Problems Error:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });

    }
};

// ==========================================
// 3. LIKE PROBLEM
// ==========================================

const likeProblem = async (req, res) => {
    try {

        const problemId = req.params.id;

        const userId = req.user.id;

        // Validate problem ID

        if (!mongoose.isObjectIdOrHexString(problemId)) {

            return res.status(400).json({
                success: false,
                message: "Invalid problem ID",
            });

        }

        // Only approved and active problems
        // can receive likes.

        const filter = {

            _id: problemId,

            ...publicProblemFilter,

            likedBy: {
                $ne: userId,
            },

        };

        // Prevent duplicate likes

        const update = {

            $addToSet: {
                likedBy: userId,
            },

            $inc: {
                likesCount: 1,
            },

        };

        // Atomic database update

        const problem =
            await Problem.findOneAndUpdate(

                filter,

                update,

                {
                    returnDocument: "after",
                    runValidators: true,
                }

            ).select("_id likesCount");

        // Check existing problem

        if (!problem) {

            const existingProblem =
                await Problem.findOne({

                    _id: problemId,

                    ...publicProblemFilter,

                }).select("_id likesCount");

            // Problem is missing or hidden

            if (!existingProblem) {

                return res.status(404).json({
                    success: false,
                    message: "Problem not found",
                });

            }

            // Problem already liked

            return res.status(200).json({

                success: true,

                message: "Problem already liked",

                problemId: existingProblem._id,

                likesCount: existingProblem.likesCount,

                isLiked: true,

            });

        }

        // Successfully liked

        return res.status(200).json({

            success: true,

            message: "Problem liked successfully",

            problemId: problem._id,

            likesCount: problem.likesCount,

            isLiked: true,

        });

    } catch (error) {

        console.error(
            "Like Problem Error:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });

    }
};

// ==========================================
// 4. UNLIKE PROBLEM
// ==========================================

const unlikeProblem = async (req, res) => {
    try {

        const problemId = req.params.id;

        const userId = req.user.id;

        // Validate problem ID

        if (!mongoose.isObjectIdOrHexString(problemId)) {

            return res.status(400).json({
                success: false,
                message: "Invalid problem ID",
            });

        }

        // Prevent duplicate unlikes
        // and negative likes count.

        const filter = {

            _id: problemId,

            ...publicProblemFilter,

            likedBy: userId,

            likesCount: {
                $gt: 0,
            },

        };

        const update = {

            $pull: {
                likedBy: userId,
            },

            $inc: {
                likesCount: -1,
            },

        };

        // Atomic database update

        const problem =
            await Problem.findOneAndUpdate(

                filter,

                update,

                {
                    returnDocument: "after",
                    runValidators: true,
                }

            ).select("_id likesCount");

        // Successfully unliked

        if (problem) {

            return res.status(200).json({

                success: true,

                message: "Problem unliked successfully",

                problemId: problem._id,

                likesCount: problem.likesCount,

                isLiked: false,

            });

        }

        // Check existing public problem

        const existingProblem =
            await Problem.findOne({

                _id: problemId,

                ...publicProblemFilter,

            }).select("_id likesCount likedBy");

        // Problem missing or hidden

        if (!existingProblem) {

            return res.status(404).json({
                success: false,
                message: "Problem not found",
            });

        }

        // Check current user's like status

        const isAlreadyLiked =
            existingProblem.likedBy.some(
                (id) =>
                    id.toString() === userId.toString()
            );

        // Handle duplicate unlike

        if (!isAlreadyLiked) {

            return res.status(200).json({

                success: true,

                message: "Problem already unliked",

                problemId: existingProblem._id,

                likesCount: existingProblem.likesCount,

                isLiked: false,

            });

        }

        // Handle inconsistent likes count

        if (existingProblem.likesCount <= 0) {

            console.error(
                "Problem likes count inconsistency:",
                problemId
            );

            return res.status(409).json({

                success: false,

                message:
                    "Problem likes count is inconsistent",

            });

        }

        // Handle concurrent like state changes

        return res.status(409).json({

            success: false,

            message:
                "Problem like state changed. Please try again",

        });

    } catch (error) {

        console.error(
            "Unlike Problem Error:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });

    }
};

// ==========================================
// 5. GET TOP 10 MOST LIKED PROBLEMS
// ==========================================

const getTopProblems = async (req, res) => {
    try {

        // Only approved and active problems

        const problems = await Problem.find({

            ...publicProblemFilter,

        })

            .select(publicFields)

            .sort({

                likesCount: -1,

                createdAt: -1,

                _id: -1,

            })

            .limit(10)

            .lean();

        // Assign rankings

        const rankedProblems = problems.map(

            (problem, index) => ({

                ...problem,

                rank: index + 1,

            })

        );

        // Success response

        return res.status(200).json({

            success: true,

            message: "Top problems fetched successfully",

            totalProblems: rankedProblems.length,

            problems: rankedProblems,

        });

    } catch (error) {

        console.error(
            "Fetch Top Problems Error:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });

    }
};

// ==========================================
// 6. GET CURRENT USER'S LIKED PROBLEMS
// ==========================================

const getMyLikedProblems = async (req, res) => {
    try {

        const userId = req.user.id;

        // Only return likes for visible problems

        const likedProblems = await Problem.find({

            ...publicProblemFilter,

            likedBy: userId,

        })

            .select("_id")

            .lean();

        // Convert IDs into strings

        const likedProblemIds = likedProblems.map(

            (problem) => problem._id.toString()

        );

        // Success response

        return res.status(200).json({

            success: true,

            message: "Liked problems fetched successfully",

            likedProblemIds,

        });

    } catch (error) {

        console.error(
            "Fetch My Likes Error:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });

    }
};

// ==========================================
// 7. GET PROBLEM CATEGORY COUNTS
// ==========================================

const getCategoryCounts = async (req, res) => {
    try {

        // Count only approved and active problems

        const categoryData =
            await Problem.aggregate([

                {
                    $match: {
                        ...publicProblemFilter,
                    },
                },

                {
                    $group: {

                        _id: "$category",

                        count: {
                            $sum: 1,
                        },

                    },
                },

            ]);

        // Initialize all categories

        const categoryCounts = {};

        allowedCategories.forEach((category) => {

            categoryCounts[category] = 0;

        });

        // Assign actual database counts

        categoryData.forEach((item) => {

            if (allowedCategories.includes(item._id)) {

                categoryCounts[item._id] = item.count;

            }

        });

        // Calculate total visible problems

        const totalProblems = categoryData.reduce(

            (total, item) =>
                total + item.count,

            0

        );

        // Success response

        return res.status(200).json({

            success: true,

            message:
                "Category counts fetched successfully",

            totalProblems,

            categoryCounts,

        });

    } catch (error) {

        console.error(
            "Fetch Category Counts Error:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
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

    getCategoryCounts,

};