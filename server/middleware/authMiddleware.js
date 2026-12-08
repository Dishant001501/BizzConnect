const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ==========================================
// PROTECT ROUTES
// ==========================================

const protect = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    // Check authorization header
    if (
      !authorization ||
      !authorization.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Please login first",
      });
    }

    // Extract JWT token
    const token = authorization.split(" ")[1];

    // Verify JWT token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    // Validate token payload
    if (
      !decoded ||
      typeof decoded !== "object" ||
      !decoded.id
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    // Find authenticated user
    const user = await User.findById(decoded.id)
      .select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // Check account status
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is deactivated",
      });
    }

    // ======================================
    // TOKEN VERSION VALIDATION
    // ======================================

    const currentTokenVersion = user.tokenVersion ?? 0;
    const issuedTokenVersion = decoded.tokenVersion ?? 0;

    if (currentTokenVersion !== issuedTokenVersion) {
      return res.status(401).json({
        success: false,
        message:
          "Your session is no longer valid. Please login again",
      });
    }

    // Attach authenticated user
    req.user = {
      id: user._id,
      role: user.role,
    };

    next();

  } catch (error) {

    // Expired token
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please login again",
      });
    }

    // Invalid token
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "CastError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    console.error(
      "Authentication Error:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ==========================================
// ROLE-BASED AUTHORIZATION
// ==========================================

const authorizeRoles = (...roles) => {
  return (req, res, next) => {

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to perform this action",
      });
    }

    next();
  };
};

// ==========================================
// EXPORT MIDDLEWARE
// ==========================================

module.exports = {
  protect,
  authorizeRoles,
};