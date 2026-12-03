const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
  registerUser,
  loginUser,
  getMe,
  forgotPassword,
  resetPassword,
  googleLogin,
  linkGoogleAccount,
} = require("../controllers/authController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// FORGOT PASSWORD RATE LIMITER
// ==========================================

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many password reset requests. Please try again later.",
  },
});

// ==========================================
// RESET PASSWORD RATE LIMITER
// ==========================================

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many password reset attempts. Please try again later.",
  },
});

// ==========================================
// GOOGLE LOGIN RATE LIMITER
// ==========================================

const googleLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many Google sign-in requests. Please try again later.",
  },
});

// ==========================================
// GOOGLE ACCOUNT LINKING RATE LIMITER
// ==========================================

const googleLinkLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many account linking attempts. Please try again later.",
  },
});

// ==========================================
// NORMAL AUTHENTICATION ROUTES
// ==========================================

router.post("/register", registerUser);

router.post("/login", loginUser);

// ==========================================
// PASSWORD RECOVERY ROUTES
// ==========================================

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  forgotPassword
);

router.post(
  "/reset-password",
  resetPasswordLimiter,
  resetPassword
);

// ==========================================
// GOOGLE AUTHENTICATION ROUTES
// ==========================================

router.post(
  "/google",
  googleLoginLimiter,
  googleLogin
);

router.post(
  "/google/link",
  googleLinkLimiter,
  linkGoogleAccount
);

// ==========================================
// PROTECTED ROUTES
// ==========================================

router.get("/me", protect, getMe);

// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;