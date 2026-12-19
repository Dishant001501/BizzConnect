const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const protectAdmin = async (req, res, next) => {

    const authorization = req.headers.authorization;

    // ========================================
    // CHECK AUTHORIZATION HEADER
    // ========================================

    if (
        !authorization ||
        !authorization.startsWith("Bearer ")
    ) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Admin login required",
        });
    }

    const token = authorization.slice(7).trim();

    let decoded;

    // ========================================
    // VERIFY JWT TOKEN
    // ========================================

    try {
        decoded = jwt.verify(
            token,
            process.env.ADMIN_JWT_SECRET,
            {
                algorithms: ["HS256"],
                issuer: "bizzconnect-admin",
                audience: "bizzconnect-admin-panel",
            }
        );

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired Admin token",
        });
    }

    // ========================================
    // VERIFY ADMIN ROLE AND ID
    // ========================================

    if (
        !decoded ||
        decoded.role !== "admin" ||
        decoded.id !== "primary-admin"
    ) {
        return res.status(403).json({
            success: false,
            message: "Admin access required",
        });
    }

    // ========================================
    // CHECK ADMIN ACCOUNT IN DATABASE
    // ========================================

    try {
        const admin = await Admin.findById(decoded.id);

        if (!admin || !admin.isActive) {
            return res.status(403).json({
                success: false,
                message: "Admin account is inactive or unavailable",
            });
        }

        req.admin = admin;

        next();

    } catch (error) {
        console.error(
            "Admin Authentication Error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

module.exports = protectAdmin;