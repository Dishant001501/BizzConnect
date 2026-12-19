const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Admin = require("../models/Admin");

// ========================================
// ADMIN LOGIN
// ========================================

const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        // VALIDATE LOGIN INPUT

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            email.length > 80 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid email and password are required",
            });
        }

        // FIND ADMIN ACCOUNT

        const admin = await Admin.findById(
            "primary-admin"
        ).select("+passwordHash");

        if (!admin || !admin.isActive) {
            return res.status(401).json({
                success: false,
                message: "Invalid Admin credentials",
            });
        }

        // VERIFY PASSWORD

        const isPasswordValid = await bcrypt.compare(
            password,
            admin.passwordHash
        );

        if (
            admin.username !== email.trim().toLowerCase() ||
            !isPasswordValid
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid Admin credentials",
            });
        }

        // GENERATE JWT TOKEN

        const token = jwt.sign(
            {
                id: admin._id,
                role: "admin",
            },
            process.env.ADMIN_JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: "4h",
                issuer: "bizzconnect-admin",
                audience: "bizzconnect-admin-panel",
            }
        );

        // UPDATE LAST LOGIN TIME

        admin.lastLogin = new Date();

        await admin.save();

        // SUCCESS RESPONSE

        return res.status(200).json({
            success: true,
            message: "Admin login successful",
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.username,
                role: "admin",
                lastLogin: admin.lastLogin,
            },
        });

    } catch (error) {
        console.error("Admin Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// ========================================
// GET ADMIN PROFILE
// ========================================

const getAdminProfile = async (req, res) => {
    return res.status(200).json({
        success: true,
        admin: {
            id: req.admin._id,
            name: req.admin.name,
            email: req.admin.username,
            role: "admin",
            isActive: req.admin.isActive,
            lastLogin: req.admin.lastLogin,
        },
    });
};

module.exports = {
    loginAdmin,
    getAdminProfile,
};