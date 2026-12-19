const express = require("express");

const {
    getProblems,
    getProblemById,
    approveProblem,
    rejectProblem,
    updateProblemStatus,
    deleteProblem,
} = require("../controllers/adminProblemController");

const protectAdmin = require(
    "../middleware/adminAuthMiddleware"
);

const router = express.Router();

// ==========================================
// REAL-TIME PROBLEM NOTIFICATION
// ==========================================

const notifyMainServer = async () => {

    const mainServerURL = (
        process.env.MAIN_SERVER_URL ||
        "http://localhost:5000"
    ).replace(/\/+$/, "");

    const eventSecret =
        process.env.PROBLEM_EVENT_SECRET;

    if (!eventSecret) {

        console.error(
            "PROBLEM_EVENT_SECRET is not configured"
        );

        return;

    }

    try {

        const response = await fetch(

            `${mainServerURL}/api/problems/events/notify`,

            {
                method: "POST",

                headers: {

                    "Content-Type": "application/json",

                    "X-Problem-Event-Secret": eventSecret,

                },

                body: JSON.stringify({

                    updated: true,

                }),

                signal: AbortSignal.timeout(3000),

            }

        );

        if (!response.ok) {

            throw new Error(
                `Notification failed: HTTP ${response.status}`
            );

        }

        const data = await response.json();

        console.log(
            "Main Server notified successfully!"
        );

        console.log(
            "Connected users notified:",
            data.notifiedClients
        );

    } catch (error) {

        console.error(
            "Problem notification failed:",
            error.message
        );

        // Existing polling remains active
        // if notification delivery fails.

    }

};

// ==========================================
// REAL-TIME ADMIN ACTION MIDDLEWARE
// ==========================================

const notifyAfterProblemAction = (req, res, next) => {

    res.once("finish", () => {

        if (
            res.statusCode >= 200 &&
            res.statusCode < 300
        ) {

            notifyMainServer();

        }

    });

    next();

};

// ========================================
// PROTECT ALL ADMIN PROBLEM ROUTES
// ========================================

router.use(protectAdmin);

// ==========================================
// NOTIFY MAIN WEBSITE AFTER ADMIN ACTIONS
// ==========================================

router.use((req, res, next) => {

    const isProblemUpdate =

        req.method === "PATCH" &&

        /^\/[^/]+\/(approve|reject|status)\/?$/.test(
            req.path
        );

    const isProblemDelete =

        req.method === "DELETE" &&

        /^\/[^/]+\/?$/.test(req.path);

    if (
        isProblemUpdate ||
        isProblemDelete
    ) {

        return notifyAfterProblemAction(
            req,
            res,
            next
        );

    }

    next();

});

// ========================================
// 1. GET ALL PROBLEMS
// ========================================

router.get("/", getProblems);

// ========================================
// 2. VIEW SINGLE PROBLEM
// ========================================

router.get("/:id", getProblemById);

// ========================================
// 3. APPROVE PROBLEM
// ========================================

router.patch("/:id/approve", approveProblem);

// ========================================
// 4. REJECT PROBLEM
// ========================================

router.patch("/:id/reject", rejectProblem);

// ========================================
// 5. ACTIVATE / DEACTIVATE PROBLEM
// ========================================

router.patch("/:id/status", updateProblemStatus);

// ========================================
// 6. DELETE PROBLEM
// ========================================

router.delete("/:id", deleteProblem);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;