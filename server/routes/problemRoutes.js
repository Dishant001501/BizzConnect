const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const {
    createProblem,
    getAllProblems,
    likeProblem,
    unlikeProblem,
    getTopProblems,
    getMyLikedProblems,
    getCategoryCounts,
} = require("../controllers/problemController");

const { protect } = require("../middleware/authMiddleware");

// ==========================================
// REAL-TIME CONFIGURATION
// ==========================================

const connectedClients = new Set();

const HEARTBEAT_INTERVAL = 10000;

// ==========================================
// BROADCAST PROBLEM UPDATE
// ==========================================

const broadcastProblemUpdate = () => {

    const event =
        "event: problems-changed\n" +
        'data: {"updated":true}\n\n';

    let notifiedClients = 0;

    for (const client of connectedClients) {

        if (
            client.writableEnded ||
            client.destroyed
        ) {

            connectedClients.delete(client);

            continue;

        }

        try {

            // Prevent slow connections from
            // accumulating buffered messages.

            if (client.writableNeedDrain) {

                client.destroy();

                continue;

            }

            client.write(event);

            notifiedClients++;

        } catch (error) {

            connectedClients.delete(client);

            client.destroy();

        }

    }

    console.log(
        "Problem update broadcast to",
        notifiedClients,
        "client(s)"
    );

    return notifiedClients;

};

// ==========================================
// VERIFY INTERNAL EVENT SECRET
// ==========================================

const verifyEventSecret = (req, res, next) => {

    const expectedSecret =
        process.env.PROBLEM_EVENT_SECRET;

    const receivedSecret =
        req.get("X-Problem-Event-Secret");

    // Check server configuration.

    if (
        !expectedSecret ||
        expectedSecret.length < 32
    ) {

        return res.status(503).json({

            success: false,

            message:
                "Problem event service is not configured",

        });

    }

    if (!receivedSecret) {

        return res.status(401).json({

            success: false,

            message: "Event authentication required",

        });

    }

    const expectedBuffer = Buffer.from(
        expectedSecret
    );

    const receivedBuffer = Buffer.from(
        receivedSecret
    );

    const isValid =

        expectedBuffer.length === receivedBuffer.length &&

        crypto.timingSafeEqual(
            expectedBuffer,
            receivedBuffer
        );

    if (!isValid) {

        return res.status(403).json({

            success: false,

            message: "Invalid event authentication",

        });

    }

    next();

};

// ==========================================
// NOTIFY CLIENTS AFTER SUCCESSFUL USER ACTION
// ==========================================

const notifyAfterSuccess = (req, res, next) => {

    res.once("finish", () => {

        if (
            res.statusCode >= 200 &&
            res.statusCode < 300
        ) {

            broadcastProblemUpdate();

        }

    });

    next();

};

// ==========================================
// REAL-TIME SSE ENDPOINT
// ==========================================

router.get("/events", (req, res) => {

    res.status(200);

    res.setHeader(
        "Content-Type",
        "text/event-stream"
    );

    res.setHeader(
        "Cache-Control",
        "no-cache, no-transform"
    );

    res.setHeader(
        "Connection",
        "keep-alive"
    );

    res.setHeader(
        "X-Accel-Buffering",
        "no"
    );

    // Disable timeout for this connection.

    req.socket.setTimeout(0);

    req.socket.setKeepAlive(true);

    res.flushHeaders();

    // Browser reconnect interval.

    res.write("retry: 3000\n\n");

    // Initial connection message.

    res.write(": connected\n\n");

    connectedClients.add(res);

    console.log(
        "Problem SSE client connected. Total:",
        connectedClients.size
    );

    // ======================================
    // KEEP CONNECTION ALIVE
    // ======================================

    const heartbeat = setInterval(() => {

        if (
            res.writableEnded ||
            res.destroyed
        ) {
            return;
        }

        if (res.writableNeedDrain) {

            res.destroy();

            return;

        }

        res.write(": heartbeat\n\n");

    }, HEARTBEAT_INTERVAL);

    // ======================================
    // CONNECTION CLEANUP
    // ======================================

    const cleanup = () => {

        clearInterval(heartbeat);

        const removed =
            connectedClients.delete(res);

        if (removed) {

            console.log(
                "Problem SSE client disconnected. Total:",
                connectedClients.size
            );

        }

    };

    res.once("close", cleanup);

    res.once("error", cleanup);

});

// ==========================================
// INTERNAL ADMIN EVENT NOTIFICATION
// ==========================================

router.post(

    "/events/notify",

    verifyEventSecret,

    (req, res) => {

        console.log(
            "Problem update notification received from Admin Server"
        );

        const notifiedClients =
            broadcastProblemUpdate();

        return res.status(200).json({

            success: true,

            message: "Problem update broadcast successfully",

            notifiedClients,

        });

    }

);

// ==========================================
// CREATE PROBLEM - PROTECTED
// ==========================================

router.post(
    "/",
    protect,
    notifyAfterSuccess,
    createProblem
);

// ==========================================
// GET ALL PROBLEMS - PUBLIC
// ==========================================

router.get("/", getAllProblems);

// ==========================================
// GET TOP 10 PROBLEMS - PUBLIC
// ==========================================

router.get("/top", getTopProblems);

// ==========================================
// GET CURRENT USER'S LIKED PROBLEMS
// ==========================================

router.get(
    "/my-likes",
    protect,
    getMyLikedProblems
);

// ==========================================
// GET CATEGORY COUNTS - PUBLIC
// ==========================================

router.get(
    "/category-counts",
    getCategoryCounts
);

// ==========================================
// LIKE PROBLEM - PROTECTED
// ==========================================

router.put(
    "/:id/like",
    protect,
    notifyAfterSuccess,
    likeProblem
);

// ==========================================
// UNLIKE PROBLEM - PROTECTED
// ==========================================

router.delete(
    "/:id/like",
    protect,
    notifyAfterSuccess,
    unlikeProblem
);

// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;