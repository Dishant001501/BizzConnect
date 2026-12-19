const Problem = require("../models/Problem");

// ========================================
// COMMON FILTERS
// ========================================

const pendingFilter = {
    approvalStatus: {
        $nin: ["approved", "rejected"],
    },
};

const activeFilter = {
    approvalStatus: "approved",
    isActive: true,
};

const inactiveFilter = {
    $or: [
        {
            approvalStatus: {
                $ne: "approved",
            },
        },
        {
            isActive: {
                $ne: true,
            },
        },
    ],
};

// ========================================
// SELECTED PROBLEM FIELDS
// ========================================

const fields =
    "_id title description category region createdBy likesCount approvalStatus isActive approvedBy approvedAt rejectionReason createdAt updatedAt";

// ========================================
// HELPER FUNCTIONS
// ========================================

const isValidId = (id) => {
    return (
        typeof id === "string" &&
        /^[a-fA-F0-9]{24}$/.test(id)
    );
};

// FORMAT PROBLEM RESPONSE

const formatProblem = (problem) => {

    const validStatuses = [
        "pending",
        "approved",
        "rejected",
    ];

    const approvalStatus = validStatuses.includes(
        problem.approvalStatus
    )
        ? problem.approvalStatus
        : "pending";

    return {
        ...problem,

        approvalStatus,

        isActive:
            approvalStatus === "approved" &&
            problem.isActive === true,

        approvedAt: problem.approvedAt || null,

        approvedBy: problem.approvedBy || null,

        rejectionReason: problem.rejectionReason || "",

        likesCount: problem.likesCount ?? 0,
    };
};

// COMMON ERROR RESPONSE

const fail = (res, status, message) => {
    return res.status(status).json({
        success: false,
        message,
    });
};

// COMMON ERROR HANDLER

const wrap = (handler) => async (req, res) => {

    try {

        return await handler(req, res);

    } catch (error) {

        console.error(
            "Admin Problem Error:",
            error.message
        );

        if (error.name === "ValidationError") {

            return fail(
                res,
                400,
                "Invalid problem data"
            );

        }

        return fail(
            res,
            500,
            "Unable to complete problem request"
        );

    }

};

// ========================================
// 1. GET ALL PROBLEMS
// ========================================

const getProblems = wrap(async (req, res) => {

    const {
        search = "",
        status = "all",
        page = "1",
        limit = "10",
    } = req.query;

    // ====================================
    // VALIDATE FILTERS
    // ====================================

    const allowedStatuses = [
        "all",
        "pending",
        "approved",
        "rejected",
        "active",
        "inactive",
    ];

    if (
        typeof search !== "string" ||
        search.length > 100 ||
        !allowedStatuses.includes(status) ||
        typeof page !== "string" ||
        typeof limit !== "string"
    ) {

        return fail(
            res,
            400,
            "Invalid search or status filters"
        );

    }

    // ====================================
    // PAGINATION
    // ====================================

    const pageNumber = Number(page);

    const pageLimit = Number(limit);

    if (
        !Number.isSafeInteger(pageNumber) ||
        pageNumber < 1 ||
        pageNumber > 100000 ||
        !Number.isSafeInteger(pageLimit) ||
        pageLimit < 1 ||
        pageLimit > 50
    ) {

        return fail(
            res,
            400,
            "Invalid pagination parameters"
        );

    }

    const skip = (pageNumber - 1) * pageLimit;

    const conditions = [];

    // ====================================
    // SEARCH FILTER
    // ====================================

    if (search.trim()) {

        const safeSearch = search
            .trim()
            .replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

        const searchRegex = new RegExp(
            safeSearch,
            "i"
        );

        conditions.push({
            $or: [
                { title: searchRegex },
                { category: searchRegex },
                { region: searchRegex },
            ],
        });

    }

    // ====================================
    // APPROVAL AND STATUS FILTERS
    // ====================================

    if (status === "pending") {
        conditions.push(pendingFilter);
    }

    if (status === "approved") {
        conditions.push({
            approvalStatus: "approved",
        });
    }

    if (status === "rejected") {
        conditions.push({
            approvalStatus: "rejected",
        });
    }

    if (status === "active") {
        conditions.push(activeFilter);
    }

    if (status === "inactive") {
        conditions.push(inactiveFilter);
    }

    // ====================================
    // FINAL DATABASE FILTER
    // ====================================

    const filter = conditions.length
        ? { $and: conditions }
        : {};

    // ====================================
    // FETCH PROBLEMS AND DYNAMIC STATISTICS
    // ====================================

    const [
        problems,
        total,
        totalProblems,
        activeProblems,
        pendingProblems,
        rejectedProblems,
    ] = await Promise.all([

        // Problem records

        Problem.find(filter)
            .select(fields)
            .sort({
                createdAt: -1,
                _id: -1,
            })
            .skip(skip)
            .limit(pageLimit)
            .lean(),

        // Matching records

        Problem.countDocuments(filter),

        // Total problems

        Problem.countDocuments({}),

        // Active problems

        Problem.countDocuments(activeFilter),

        // Pending problems

        Problem.countDocuments(pendingFilter),

        // Rejected problems

        Problem.countDocuments({
            approvalStatus: "rejected",
        }),

    ]);

    const totalPages = Math.ceil(
        total / pageLimit
    );

    // ====================================
    // SUCCESS RESPONSE
    // ====================================

    return res.status(200).json({

        success: true,

        problems: problems.map(formatProblem),

        stats: {
            totalProblems,
            activeProblems,
            pendingProblems,
            rejectedProblems,
        },

        pagination: {

            currentPage: pageNumber,

            limit: pageLimit,

            totalProblems: total,

            totalPages,

            hasNextPage:
                pageNumber < totalPages,

            hasPreviousPage:
                pageNumber > 1 && totalPages > 0,

        },

    });

});

// ========================================
// 2. VIEW SINGLE PROBLEM
// ========================================

const getProblemById = wrap(async (req, res) => {

    const { id } = req.params;

    // Validate problem ID

    if (!isValidId(id)) {

        return fail(
            res,
            400,
            "Invalid problem ID"
        );

    }

    // Fetch complete problem details

    const problem = await Problem.findById(id)
        .select(fields)
        .lean();

    if (!problem) {

        return fail(
            res,
            404,
            "Problem not found"
        );

    }

    return res.status(200).json({

        success: true,

        problem: formatProblem(problem),

    });

});

// ========================================
// COMMON PROBLEM STATUS UPDATE
// ========================================

const changeProblem = async (
    req,
    res,
    updates,
    message,
    approvedOnly = false
) => {

    const { id } = req.params;

    if (!isValidId(id)) {

        return fail(
            res,
            400,
            "Invalid problem ID"
        );

    }

    const filter = {
        _id: id,
    };

    // Only approved problems can be
    // activated or deactivated.

    if (approvedOnly) {

        filter.approvalStatus = "approved";

    }

    // Update database record

    const problem = await Problem.findOneAndUpdate(

        filter,

        {
            $set: updates,
        },

        {
            returnDocument: "after",
            runValidators: true,
        }

    )
        .select(fields)
        .lean();

    // Handle missing or unapproved problem

    if (!problem) {

        if (
            approvedOnly &&
            await Problem.exists({ _id: id })
        ) {

            return fail(
                res,
                409,
                "Only approved problems can change visibility"
            );

        }

        return fail(
            res,
            404,
            "Problem not found"
        );

    }

    // Success response

    return res.status(200).json({

        success: true,

        message,

        problem: formatProblem(problem),

    });

};

// ========================================
// 3. APPROVE PROBLEM
// ========================================

const approveProblem = wrap(async (req, res) => {

    return changeProblem(

        req,

        res,

        {

            approvalStatus: "approved",

            isActive: true,

            approvedBy: String(req.admin._id),

            approvedAt: new Date(),

            rejectionReason: "",

        },

        "Problem approved successfully"

    );

});

// ========================================
// 4. REJECT PROBLEM
// ========================================

const rejectProblem = wrap(async (req, res) => {

    const { reason } = req.body || {};

    // Validate rejection reason

    if (
        typeof reason !== "string" ||
        !reason.trim() ||
        reason.trim().length > 500
    ) {

        return fail(

            res,

            400,

            "A rejection reason of 1 to 500 characters is required"

        );

    }

    // Reject and hide problem

    return changeProblem(

        req,

        res,

        {

            approvalStatus: "rejected",

            isActive: false,

            approvedBy: null,

            approvedAt: null,

            rejectionReason: reason.trim(),

        },

        "Problem rejected successfully"

    );

});

// ========================================
// 5. ACTIVATE / DEACTIVATE PROBLEM
// ========================================

const updateProblemStatus = wrap(async (req, res) => {

    const { isActive } = req.body || {};

    // Validate boolean status

    if (typeof isActive !== "boolean") {

        return fail(

            res,

            400,

            "isActive must be true or false"

        );

    }

    // Only approved problems can
    // change public visibility.

    return changeProblem(

        req,

        res,

        {
            isActive,
        },

        isActive

            ? "Problem activated successfully"

            : "Problem deactivated successfully",

        true

    );

});

// ========================================
// 6. DELETE PROBLEM
// ========================================

const deleteProblem = wrap(async (req, res) => {

    const { id } = req.params;

    // Validate problem ID

    if (!isValidId(id)) {

        return fail(
            res,
            400,
            "Invalid problem ID"
        );

    }

    // Permanently delete selected problem

    const problem = await Problem.findByIdAndDelete(id)
        .select("_id title")
        .lean();

    if (!problem) {

        return fail(
            res,
            404,
            "Problem not found"
        );

    }

    // Success response

    return res.status(200).json({

        success: true,

        message: "Problem deleted successfully",

        deletedProblem: {

            id: problem._id,

            title: problem.title,

        },

    });

});

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {

    getProblems,

    getProblemById,

    approveProblem,

    rejectProblem,

    updateProblemStatus,

    deleteProblem,

};