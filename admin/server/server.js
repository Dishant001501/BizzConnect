
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");
const Blog = require("./models/Blog");

// Admin routes
const adminAuthRoutes = require("./routes/adminAuthRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const adminBusinessRoutes = require("./routes/adminBusinessRoutes");
const adminProblemRoutes = require("./routes/adminProblemRoutes");
const adminBlogRoutes = require("./routes/adminBlogRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");
const adminEnquiryRoutes = require("./routes/adminEnquiryRoutes");


const app = express();

// Environment validation
if (
    !process.env.ADMIN_JWT_SECRET ||
    process.env.ADMIN_JWT_SECRET.length < 64
) {
    console.error("Admin JWT secret is missing or insecure");
    process.exit(1);
}

// Security middleware
app.use(helmet());

app.use(
    cors({
        origin: process.env.ADMIN_CLIENT_URL,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

// Body parser
app.use(express.json({ limit: "1mb" }));

app.use(
    express.urlencoded({
        extended: true,
        limit: "1mb",
    })
);

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Bizzconnect Admin Backend is Running!",
    });
});

// Health check
app.get("/api/admin/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "Bizzconnect Admin Backend",
        status: "Running",
    });
});

// API routes
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/businesses", adminBusinessRoutes);
app.use("/api/admin/problems", adminProblemRoutes);
app.use("/api/admin/blogs", adminBlogRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/enquiries", adminEnquiryRoutes);


// Route not found
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found",
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error("Admin Server Error:", error.name);

    if (res.headersSent) {
        return next(error);
    }

    const status = error.status || 500;

    return res.status(status).json({
        success: false,
        message:
            status >= 500
                ? "Internal server error"
                : error.message,
    });
});

// Start server
const PORT = process.env.PORT || 5001;

const startServer = async () => {
    try {
        await connectDB();

        await Blog.init();
        await Blog.createIndexes();

        console.log("Blog indexes initialized successfully!");

        app.listen(PORT, () => {
            console.log("----------------------------------------");
            console.log("Bizzconnect Admin Backend");
            console.log(`Server running on port ${PORT}`);
            console.log(`URL: http://localhost:${PORT}`);
            console.log("----------------------------------------");
        });

    } catch (error) {
        console.error(
            "Admin server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
