const mongoose = require("mongoose");

// ========================================
// GET DASHBOARD STATISTICS
// ========================================

const getDashboardStats = async (req, res) => {
    try {

        const db = mongoose.connection.db;

        // DATABASE CONNECTION CHECK

        if (!db || mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                success: false,
                message: "Database connection is unavailable",
            });
        }

        // ========================================
        // DATABASE COLLECTIONS
        // ========================================

        const businesses = db.collection("businesses");

        const problems = db.collection("problems");

        const blogs = db.collection("blogs");

        // ========================================
        // BUSINESS FILTERS
        // ========================================

        const activeBusinessFilter = {
            approvalStatus: "approved",
            isActive: true,
        };

        const pendingBusinessFilter = {
            approvalStatus: {
                $nin: ["approved", "rejected"],
            },
        };

        const approvedBusinessFilter = {
            approvalStatus: "approved",
        };

        const rejectedBusinessFilter = {
            approvalStatus: "rejected",
        };

        const inactiveBusinessFilter = {
            $or: [
                {
                    isActive: {
                        $ne: true,
                    },
                },
                {
                    approvalStatus: {
                        $ne: "approved",
                    },
                },
            ],
        };

        // ========================================
        // PROBLEM FILTERS
        // ========================================

        // Only approved and active problems
        // are visible on the main website.

        const activeProblemFilter = {
            approvalStatus: "approved",
            isActive: true,
        };

        // Includes older problems with missing
        // or invalid approval status.

        const pendingProblemFilter = {
            approvalStatus: {
                $nin: ["approved", "rejected"],
            },
        };

        const approvedProblemFilter = {
            approvalStatus: "approved",
        };

        const rejectedProblemFilter = {
            approvalStatus: "rejected",
        };

        const inactiveProblemFilter = {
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
        // FETCH ALL DATABASE STATISTICS
        // ========================================

        const [
            totalBusinesses,
            activeBusinesses,
            approvedBusinesses,
            rejectedBusinesses,
            inactiveBusinesses,
            pendingBusinesses,

            totalProblems,
            activeProblems,
            approvedProblems,
            rejectedProblems,
            inactiveProblems,
            pendingProblems,

            publishedBlogs,

            recentBusinesses,
            recentProblems,

        ] = await Promise.all([

            // ====================================
            // BUSINESS STATISTICS
            // ====================================

            businesses.countDocuments({}),

            businesses.countDocuments(
                activeBusinessFilter
            ),

            businesses.countDocuments(
                approvedBusinessFilter
            ),

            businesses.countDocuments(
                rejectedBusinessFilter
            ),

            businesses.countDocuments(
                inactiveBusinessFilter
            ),

            businesses.countDocuments(
                pendingBusinessFilter
            ),

            // ====================================
            // PROBLEM STATISTICS
            // ====================================

            problems.countDocuments({}),

            problems.countDocuments(
                activeProblemFilter
            ),

            problems.countDocuments(
                approvedProblemFilter
            ),

            problems.countDocuments(
                rejectedProblemFilter
            ),

            problems.countDocuments(
                inactiveProblemFilter
            ),

            problems.countDocuments(
                pendingProblemFilter
            ),

            // ====================================
            // PUBLISHED BLOGS
            // ====================================

            blogs.countDocuments({
                status: "published",
            }),

            // ====================================
            // RECENT PENDING BUSINESSES
            // ====================================

            businesses

                .find(pendingBusinessFilter)

                .project({
                    businessName: 1,
                    createdAt: 1,
                })

                .sort({
                    createdAt: -1,
                    _id: -1,
                })

                .limit(5)

                .toArray(),

            // ====================================
            // RECENT PENDING PROBLEMS
            // ====================================

            problems

                .find(pendingProblemFilter)

                .project({
                    title: 1,
                    createdAt: 1,
                })

                .sort({
                    createdAt: -1,
                    _id: -1,
                })

                .limit(5)

                .toArray(),

        ]);

        // ========================================
        // FORMAT BUSINESS APPROVALS
        // ========================================

        const businessApprovals = recentBusinesses.map(
            (business) => ({

                id: business._id.toString(),

                title: business.businessName,

                type: "business",

                createdAt: business.createdAt,

            })
        );

        // ========================================
        // FORMAT PROBLEM APPROVALS
        // ========================================

        const problemApprovals = recentProblems.map(
            (problem) => ({

                id: problem._id.toString(),

                title: problem.title,

                type: "problem",

                createdAt: problem.createdAt,

            })
        );

        // ========================================
        // COMBINE RECENT PENDING APPROVALS
        // ========================================

        const approvals = [

            ...businessApprovals,

            ...problemApprovals,

        ]

            .sort(
                (a, b) =>
                    new Date(b.createdAt || 0) -
                    new Date(a.createdAt || 0)
            )

            .slice(0, 5);

        // ========================================
        // TOTAL PENDING APPROVALS
        // ========================================

        const pendingApprovals =
            pendingBusinesses + pendingProblems;

        // ========================================
        // SUCCESS RESPONSE
        // ========================================

        return res.status(200).json({

            success: true,

            stats: {

                // BUSINESS STATISTICS

                totalBusinesses,

                activeBusinesses,

                approvedBusinesses,

                pendingBusinesses,

                rejectedBusinesses,

                inactiveBusinesses,

                // PROBLEM STATISTICS

                totalProblems,

                activeProblems,

                approvedProblems,

                pendingProblems,

                rejectedProblems,

                inactiveProblems,

                // PR HUB STATISTICS

                publishedBlogs,

                // COMBINED APPROVAL STATISTICS

                pendingApprovals,

            },

            approvals,

        });

    } catch (error) {

        console.error(
            "Dashboard Statistics Error:",
            error.message
        );

        return res.status(500).json({

            success: false,

            message: "Unable to fetch dashboard statistics",

        });

    }
};

// ========================================
// EXPORT CONTROLLER
// ========================================

module.exports = {

    getDashboardStats,

};