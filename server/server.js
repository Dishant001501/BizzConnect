
const express = require("express");
const cors = require("cors");

require("dotenv").config();

// ==========================================
// DATABASE CONNECTION
// ==========================================

const connectDB = require("./config/db");

// ==========================================
// MODELS
// ==========================================

const User = require("./models/User");
const Business = require("./models/Business");
const Enquiry = require("./models/Enquiry");

// ==========================================
// ROUTES
// ==========================================

const authRoutes = require("./routes/authRoutes");
const businessRoutes = require("./routes/businessRoutes");
const problemRoutes = require("./routes/problemRoutes");
const blogRoutes = require("./routes/blogRoutes");
const enquiryRoutes = require("./routes/enquiryRoutes");

// ==========================================
// EXPRESS APPLICATION
// ==========================================

const app = express();

const PORT = process.env.PORT || 5000;

const isProduction =
  process.env.NODE_ENV === "production";

// ==========================================
// VERCEL PROXY CONFIGURATION
// ==========================================

if (process.env.VERCEL === "1") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

// ==========================================
// ALLOWED FRONTEND ORIGINS
// ==========================================

const allowedOrigins = [
  process.env.FRONTEND_URL,
];

if (!isProduction) {
  allowedOrigins.push(
    "http://localhost:5173",
    "http://localhost:5174"
  );
}

const normalizedOrigins = allowedOrigins
  .filter(Boolean)
  .map((origin) => origin.replace(/\/+$/, ""));

// ==========================================
// CORS CONFIGURATION
// ==========================================

app.use(
  cors({
    origin: (origin, callback) => {

      // Allow Postman and server-to-server requests

      if (!origin) {
        return callback(null, true);
      }

      // Allow configured frontend websites

      if (normalizedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error(
        "Origin not allowed by CORS"
      );

      error.status = 403;

      return callback(error);
    },

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ==========================================
// BODY PARSER
// ==========================================

app.use(express.json({ limit: "1mb" }));

// ==========================================
// TEST API
// ==========================================

app.get("/", (req, res) => {
  res.send("Bizzconnect Backend is Running!");
});

// ==========================================
// DATABASE CONNECTION MIDDLEWARE
// ==========================================

app.use("/api", async (req, res, next) => {

  try {

    await connectDB();

    next();

  } catch (error) {

    console.error(
      "Database connection error:",
      error.name
    );

    return res.status(503).json({

      success: false,

      message: "Database connection unavailable",

    });

  }

});

// ==========================================
// PREVENT CACHING API RESPONSES
// ==========================================

app.use("/api", (req, res, next) => {

  res.setHeader("Cache-Control", "no-store");

  next();

});

// ==========================================
// HEALTH CHECK API
// ==========================================

app.get("/api/health", (req, res) => {

  return res.status(200).json({

    success: true,

    message: "Bizzconnect API is healthy",

    database: "Connected",

    environment: isProduction
      ? "production"
      : "development",

  });

});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

app.use("/api/auth", authRoutes);

// ==========================================
// BUSINESS LISTING ROUTES
// ==========================================

app.use("/api/businesses", businessRoutes);

// ==========================================
// PROBLEM ROUTES
// ==========================================

app.use("/api/problems", problemRoutes);

// ==========================================
// PUBLIC BLOG / PR HUB ROUTES
// ==========================================

app.use("/api/blogs", blogRoutes);

// ==========================================
// CONTACT US / ENQUIRY ROUTES
// ==========================================

app.use("/api/enquiries", enquiryRoutes);

// ==========================================
// API NOT FOUND
// ==========================================

app.use((req, res) => {

  return res.status(404).json({

    success: false,

    message: "Route not found",

  });

});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {

  console.error("Server Error:", error.name);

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

// ==========================================
// START LOCAL DEVELOPMENT SERVER
// ==========================================

const startServer = async () => {

  try {

    // Connect MongoDB

    await connectDB();

    // Initialize models and indexes

    await User.init();
    await Business.init();
    await Enquiry.init();

    await User.createIndexes();
    await Business.createIndexes();
    await Enquiry.createIndexes();

    console.log(
      "User indexes initialized successfully!"
    );

    console.log(
      "Business indexes initialized successfully!"
    );

    console.log(
      "Enquiry indexes initialized successfully!"
    );

    // Start local Express server

    app.listen(PORT, () => {

      console.log(
        `Server running on port ${PORT}`
      );

    });

  } catch (error) {

    console.error(

      "Server startup failed:",

      error.message

    );

    process.exit(1);

  }

};

// ==========================================
// LOCAL SERVER ONLY
// ==========================================

if (process.env.VERCEL !== "1") {

  if (require.main === module) {

    startServer();

  }

}

// ==========================================
// EXPORT EXPRESS APP FOR VERCEL
// ==========================================

module.exports = app;
