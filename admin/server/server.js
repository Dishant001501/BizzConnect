require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");

// ==========================================
// ENVIRONMENT VALIDATION
// ==========================================

if (
    !process.env.ADMIN_JWT_SECRET ||
    process.env.ADMIN_JWT_SECRET.length < 64
) {
    throw new Error(
        "Admin JWT secret is missing or insecure"
    );
}

// ==========================================
// EXPRESS APPLICATION
// ==========================================

const app = express();

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

app.use(helmet());

// ==========================================
// CORS CONFIGURATION
// ==========================================

app.use(
    cors({
        origin: process.env.ADMIN_CLIENT_URL,

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization",
        ],

        // Cache successful browser preflight
        // permissions for up to 10 minutes

        maxAge: 600,
    })
);

// ==========================================
// REQUEST BODY PARSER
// ==========================================

app.use(
    express.json({
        limit: "1mb",
    })
);

app.use(
    express.urlencoded({
        extended: true,
        limit: "1mb",
    })
);

// ==========================================
// ROOT API
// ==========================================

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Bizzconnect Admin Backend is Running!",
    });

});

// ==========================================
// SERVER HEALTH CHECK
// ==========================================

app.get("/api/admin/health", (req, res) => {

    res.json({
        success: true,
        service: "Bizzconnect Admin Backend",
        status: "Running",
    });

});

// ==========================================
// DATABASE CONNECTION MIDDLEWARE
// ==========================================

app.use("/api/admin", async (req, res, next) => {

    // Prevent caching sensitive admin responses

    res.setHeader("Cache-Control", "no-store");

    // Start performance measurement

    const start = performance.now();

    try {

        // Reuse available database connection

        await connectDB();

    } catch (error) {

        console.error(
            "Admin DB connection failed:",
            error.name
        );

        return res.status(503).json({
            success: false,
            message: "Database temporarily unavailable",
        });

    }

    // Measure database connection waiting time

    const wait = (
        performance.now() - start
    ).toFixed(1);

    res.setHeader(
        "Server-Timing",
        "dbconnect;dur=" + wait
    );

    // ======================================
    // BLOG PERFORMANCE MONITORING
    // ======================================

    if (
        req.path.startsWith("/blogs") &&
        req.method !== "GET"
    ) {

        const method = req.method;

        res.once("finish", () => {

            console.log(
                "Admin blog",
                method,
                res.statusCode,
                {
                    dbConnectMs: Number(wait),

                    totalMs: Math.round(
                        performance.now() - start
                    ),
                }
            );

        });

    }

    next();

});

// ==========================================
// ADMIN AUTHENTICATION ROUTES
// ==========================================

app.use(
    "/api/admin/auth",
    require("./routes/adminAuthRoutes")
);

// ==========================================
// ADMIN DASHBOARD ROUTES
// ==========================================

app.use(
    "/api/admin/dashboard",
    require("./routes/adminDashboardRoutes")
);

// ==========================================
// BUSINESS MANAGEMENT ROUTES
// ==========================================

app.use(
    "/api/admin/businesses",
    require("./routes/adminBusinessRoutes")
);

// ==========================================
// PROBLEM MANAGEMENT ROUTES
// ==========================================

app.use(
    "/api/admin/problems",
    require("./routes/adminProblemRoutes")
);

// ==========================================
// BLOG MANAGEMENT ROUTES
// ==========================================

app.use(
    "/api/admin/blogs",
    require("./routes/adminBlogRoutes")
);

// ==========================================
// USER MANAGEMENT ROUTES
// ==========================================

app.use(
    "/api/admin/users",
    require("./routes/adminUserRoutes")
);

// ==========================================
// ENQUIRY MANAGEMENT ROUTES
// ==========================================

app.use(
    "/api/admin/enquiries",
    require("./routes/adminEnquiryRoutes")
);

// ==========================================
// ROUTE NOT FOUND
// ==========================================

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: "API route not found",
    });

});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {

    console.error(
        "Admin Server Error:",
        error.name
    );

    if (res.headersSent) {
        return next(error);
    }

    const status = error.status || 500;

    res.status(status).json({

        success: false,

        message:
            status >= 500
                ? "Internal server error"
                : error.message,

    });

});

// ==========================================
// LOCAL DEVELOPMENT SERVER
// ==========================================

if (
    process.env.VERCEL !== "1" &&
    require.main === module
) {

    const port = process.env.PORT || 5001;

    connectDB()
        .then(() => {

            app.listen(port, () => {

                console.log(
                    "Admin server running on port",
                    port
                );

            });

        })
        .catch((error) => {

            console.error(
                "Admin startup failed:",
                error.name
            );

            process.exit(1);

        });

}

// ==========================================
// EXPORT EXPRESS APP FOR VERCEL
// ==========================================

module.exports = app;