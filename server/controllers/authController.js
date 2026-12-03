const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const { sendEmail } = require("../config/email");
const { verifyGoogleToken } = require("../config/googleAuth");

// ==========================================
// ALLOWED BUSINESS TYPES
// ==========================================

const allowedBusinessTypes = [
  "Product Based",
  "Service Based",
  "Product and Service Based",
  "Other",
];

// ==========================================
// PASSWORD RESET CONFIGURATION
// ==========================================

const RESET_TOKEN_EXPIRY = 15 * 60 * 1000;

const RESET_RESPONSE_MESSAGE =
  "If an account exists for this email, a password reset link will be sent.";

// ==========================================
// FORMAT USER RESPONSE
// ==========================================

const formatUser = (user) => {
  const userData = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };

  if (user.role === "businessOwner") {
    userData.businessName = user.businessName;
    userData.businessType = user.businessType;
  }

  return userData;
};

// ==========================================
// GENERATE JWT TOKEN
// ==========================================

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      tokenVersion: user.tokenVersion ?? 0,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
      algorithm: "HS256",
    }
  );
};

// ==========================================
// VALIDATE EMAIL
// ==========================================

const isValidEmail = (email) => {
  return (
    typeof email === "string" &&
    email.trim().length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
};

// ==========================================
// VALIDATE PASSWORD
// ==========================================

const isValidPassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    Buffer.byteLength(password, "utf8") <= 72
  );
};

// ==========================================
// HASH RESET TOKEN
// ==========================================

const hashResetToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

// ==========================================
// VALIDATE BUSINESS DETAILS
// ==========================================

const validateBusinessDetails = (
  businessName,
  businessType
) => {
  if (
    typeof businessName !== "string" ||
    !businessName.trim()
  ) {
    return "Business name is required";
  }

  if (businessName.trim().length > 100) {
    return "Business name cannot exceed 100 characters";
  }

  if (
    typeof businessType !== "string" ||
    !allowedBusinessTypes.includes(businessType.trim())
  ) {
    return "Please select a valid business type";
  }

  return null;
};

// ==========================================
// REGISTER USER WITH AUTOMATIC LOGIN
// ==========================================

const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = "user",
      businessName,
      businessType,
    } = req.body || {};

    // Validate required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Validate email
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    // Validate role
    if (!["user", "businessOwner"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    // Validate password
    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and at most 72 bytes",
      });
    }

    // Validate business owner details
    if (role === "businessOwner") {
      const validationError = validateBusinessDetails(
        businessName,
        businessType
      );

      if (validationError) {
        return res.status(400).json({
          success: false,
          message: validationError,
        });
      }
    }

    // Check existing account
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    // Prepare user data
    const userData = {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
    };

    // Add business details
    if (role === "businessOwner") {
      userData.businessName = businessName.trim();
      userData.businessType = businessType.trim();
    }

    // Create user
    const user = await User.create(userData);

    // ======================================
    // AUTOMATIC LOGIN AFTER REGISTRATION
    // ======================================

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: formatUser(user),
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map(
        (item) => item.message
      );

      return res.status(400).json({
        success: false,
        message: errors.join(", "),
      });
    }

    console.error("Registration Error:", error.name);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ==========================================
// NORMAL LOGIN USER
// ==========================================

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      !isValidEmail(email) ||
      typeof password !== "string" ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid email and password",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    // Google-only accounts do not have passwords
    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is deactivated",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: formatUser(user),
    });

  } catch (error) {
    console.error("Login Error:", error.name);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ==========================================
// VERIFY GOOGLE CREDENTIAL HELPER
// ==========================================

const getVerifiedGoogleProfile = async (
  credential,
  res
) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    res.status(503).json({
      success: false,
      message: "Google authentication is unavailable",
    });

    return null;
  }

  if (
    typeof credential !== "string" ||
    !credential.trim() ||
    credential.length > 10000
  ) {
    res.status(400).json({
      success: false,
      message: "Google credential is required or invalid",
    });

    return null;
  }

  try {
    const profile = await verifyGoogleToken(credential);

    if (
      !profile.googleId ||
      !isValidEmail(profile.email)
    ) {
      throw new Error("Invalid Google profile");
    }

    return profile;

  } catch (error) {
    console.error(
      "Google verification failed:",
      error.name
    );

    res.status(401).json({
      success: false,
      message:
        "Invalid or expired Google credential. Please try again.",
    });

    return null;
  }
};

// ==========================================
// GOOGLE LOGIN & REGISTRATION
// ==========================================

const googleLogin = async (req, res) => {
  try {
    const {
      credential,
      role,
      businessName,
      businessType,
    } = req.body || {};

    // Verify Google identity
    const googleProfile =
      await getVerifiedGoogleProfile(
        credential,
        res
      );

    if (!googleProfile) return;

    const {
      googleId,
      name,
      email,
      picture,
      emailAuthoritative,
    } = googleProfile;

    // ======================================
    // RETURNING GOOGLE USER
    // ======================================

    let user = await User.findOne({
      googleId,
    });

    if (user) {
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: "Your account is deactivated",
        });
      }

      const token = generateToken(user);

      return res.status(200).json({
        success: true,
        message: "Google login successful",
        isNewUser: false,
        requiresRoleSelection: false,
        requiresAccountLinking: false,
        token,
        user: formatUser(user),
      });
    }

    // ======================================
    // CHECK EXISTING EMAIL ACCOUNT
    // ======================================

    const existingUser = await User.findOne({
      email,
    }).select("+googleId +password");

    if (existingUser) {
      if (!existingUser.isActive) {
        return res.status(403).json({
          success: false,
          message: "Your account is deactivated",
        });
      }

      if (existingUser.googleId) {
        return res.status(409).json({
          success: false,
          message:
            "This email is linked to another Google account",
        });
      }

      if (!existingUser.password) {
        return res.status(409).json({
          success: false,
          message:
            "Unable to link this account. Please contact support.",
        });
      }

      // Require existing account password
      return res.status(200).json({
        success: true,
        message:
          "Verify your existing account password to connect Google",
        isNewUser: false,
        requiresRoleSelection: false,
        requiresAccountLinking: true,
        googleProfile: {
          name,
          email,
          picture,
        },
      });
    }

    // ======================================
    // NEW GOOGLE USER EMAIL SECURITY
    // ======================================

    if (!emailAuthoritative) {
      return res.status(403).json({
        success: false,
        message:
          "This email requires additional verification. Please use a Gmail or Google Workspace account, or register with email and password.",
      });
    }

    // ======================================
    // ACCOUNT TYPE SELECTION
    // ======================================

    if (role === undefined) {
      return res.status(200).json({
        success: true,
        message: "Please select your account type",
        isNewUser: true,
        requiresRoleSelection: true,
        requiresAccountLinking: false,
        googleProfile: {
          name,
          email,
          picture,
        },
      });
    }

    // Validate selected role
    if (!["user", "businessOwner"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    // Validate business owner details
    if (role === "businessOwner") {
      const validationError = validateBusinessDetails(
        businessName,
        businessType
      );

      if (validationError) {
        return res.status(400).json({
          success: false,
          message: validationError,
        });
      }
    }

    // ======================================
    // CREATE NEW GOOGLE ACCOUNT
    // ======================================

    const userData = {
      name: name.trim() || email.split("@")[0],
      email,
      googleId,
      role,
      isActive: true,
    };

    if (role === "businessOwner") {
      userData.businessName = businessName.trim();
      userData.businessType = businessType.trim();
    }

    user = await User.create(userData);

    // Automatic Google login
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Google registration successful",
      isNewUser: true,
      requiresRoleSelection: false,
      requiresAccountLinking: false,
      token,
      user: formatUser(user),
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "Account already exists. Please try Google login again.",
      });
    }

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map(
        (item) => item.message
      );

      return res.status(400).json({
        success: false,
        message: errors.join(", "),
      });
    }

    console.error("Google Login Error:", error.name);

    return res.status(500).json({
      success: false,
      message: "Google authentication failed",
    });
  }
};

// ==========================================
// LINK EXISTING ACCOUNT WITH GOOGLE
// ==========================================

const linkGoogleAccount = async (req, res) => {
  try {
    const { credential, password } = req.body || {};

    if (
      typeof password !== "string" ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter your existing password",
      });
    }

    // Verify Google credential
    const googleProfile =
      await getVerifiedGoogleProfile(
        credential,
        res
      );

    if (!googleProfile) return;

    const { googleId, email } = googleProfile;

    // Check if Google account is already linked
    const linkedUser = await User.findOne({
      googleId,
    });

    if (linkedUser) {
      return res.status(409).json({
        success: false,
        message:
          "This Google account is already connected. Please sign in with Google.",
      });
    }

    // Find existing password account
    const user = await User.findOne({
      email,
    }).select("+password +googleId");

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "Unable to verify your existing account",
      });
    }

    // Verify password
    const isPasswordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect account password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is deactivated",
      });
    }

    if (user.googleId) {
      return res.status(409).json({
        success: false,
        message:
          "Your account is already connected to Google",
      });
    }

    // ======================================
    // SECURE ATOMIC ACCOUNT LINKING
    // ======================================

    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        email,
        password: user.password,
        googleId: null,
        isActive: true,
      },
      {
        $set: {
          googleId,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedUser) {
      return res.status(409).json({
        success: false,
        message:
          "Account details have changed. Please try again.",
      });
    }

    const token = generateToken(updatedUser);

    return res.status(200).json({
      success: true,
      message: "Google account connected successfully",
      isNewUser: false,
      requiresRoleSelection: false,
      requiresAccountLinking: false,
      token,
      user: formatUser(updatedUser),
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Google account is already connected",
      });
    }

    console.error(
      "Google Account Linking Error:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Unable to connect Google account",
    });
  }
};

// ==========================================
// GET CURRENT USER PROFILE
// ==========================================

const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      user: formatUser(req.user),
    });

  } catch (error) {
    console.error("Get Profile Error:", error.name);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ==========================================
// FORGOT PASSWORD
// ==========================================

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const sendGenericResponse = () => {
      return res.status(200).json({
        success: true,
        message: RESET_RESPONSE_MESSAGE,
      });
    };

    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
      throw new Error("Frontend URL is not configured");
    }

    const resetUrl = new URL(
      "/reset-password",
      frontendUrl
    );

    if (
      !["http:", "https:"].includes(resetUrl.protocol) ||
      resetUrl.username ||
      resetUrl.password ||
      (
        process.env.NODE_ENV === "production" &&
        resetUrl.protocol !== "https:"
      )
    ) {
      throw new Error("Invalid frontend URL configuration");
    }

    // Generate secure reset token
    const resetToken = crypto
      .randomBytes(32)
      .toString("hex");

    const hashedToken = hashResetToken(resetToken);

    // Only password-based accounts can reset passwords
    const user = await User.findOneAndUpdate(
      {
        email: normalizedEmail,
        isActive: true,
        password: {
          $exists: true,
          $type: "string",
          $ne: "",
        },
      },
      {
        $set: {
          resetPasswordToken: hashedToken,

          resetPasswordExpires: new Date(
            Date.now() + RESET_TOKEN_EXPIRY
          ),
        },
      },
      {
        returnDocument: "after",
      }
    );

    if (!user) {
      return sendGenericResponse();
    }

    resetUrl.searchParams.set("token", resetToken);

    const resetLink = resetUrl.toString();

    // ======================================
    // PASSWORD RESET EMAIL
    // ======================================

    const emailHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <body style="
        margin: 0;
        padding: 30px 15px;
        background: #f3f3f0;
        font-family: Arial, sans-serif;
        color: #171717;
      ">

        <div style="
          max-width: 550px;
          margin: auto;
          background: #ffffff;
          border-radius: 18px;
          overflow: hidden;
        ">

          <div style="
            background: #171717;
            color: #b7ff55;
            padding: 25px 30px;
            font-size: 23px;
            font-weight: bold;
          ">
            BIZZCONNECT
          </div>

          <div style="padding: 35px 30px;">

            <p style="
              color: #67962e;
              font-size: 12px;
              font-weight: bold;
              letter-spacing: 2px;
            ">
              ACCOUNT SECURITY
            </p>

            <h1 style="
              font-size: 28px;
              margin: 15px 0;
              color: #171717;
            ">
              Reset your password.
            </h1>

            <p style="
              color: #666666;
              font-size: 15px;
              line-height: 1.8;
            ">
              We received a request to reset the password
              for your Bizzconnect account.
            </p>

            <p style="
              color: #666666;
              font-size: 15px;
              line-height: 1.8;
            ">
              Click the button below to create a new password.
              This link will expire in 15 minutes.
            </p>

            <a
              href="${resetLink}"
              style="
                display: inline-block;
                background: #b7ff55;
                color: #171717;
                padding: 16px 28px;
                border-radius: 9px;
                font-size: 15px;
                font-weight: bold;
                text-decoration: none;
                margin: 15px 0 25px;
              "
            >
              Reset My Password
            </a>

            <div style="
              background: #f3f3f0;
              border-radius: 10px;
              padding: 18px;
              font-size: 13px;
              line-height: 1.7;
              color: #666666;
            ">
              If you did not request a password reset,
              you can safely ignore this email.
              Your password will remain unchanged.
            </div>

            <p style="
              color: #777777;
              font-size: 12px;
              line-height: 1.7;
              margin-top: 25px;
            ">
              If the button does not work, copy and paste
              this link into your browser:
            </p>

            <p style="
              color: #53752e;
              font-size: 12px;
              word-break: break-all;
            ">
              ${resetLink}
            </p>

          </div>

          <div style="
            padding: 20px;
            background: #171717;
            text-align: center;
            color: #aaaaaa;
            font-size: 12px;
          ">
            Bizzconnect — India's Startup Ecosystem
          </div>

        </div>
      </body>
      </html>
    `;

    const emailText = `
Reset your Bizzconnect password.

Open this link to create a new password:

${resetLink}

This link will expire in 15 minutes.

If you did not request a password reset,
please ignore this email.
    `;

    // ======================================
    // SEND RESET EMAIL
    // ======================================

    try {
      await sendEmail({
        to: user.email,
        subject: "Reset your Bizzconnect password",
        text: emailText,
        html: emailHtml,
      });

    } catch (emailError) {

      // Remove failed token without removing a newer one
      await User.updateOne(
        {
          _id: user._id,
          resetPasswordToken: hashedToken,
        },
        {
          $unset: {
            resetPasswordToken: 1,
            resetPasswordExpires: 1,
          },
        }
      );

      console.error(
        "Password reset email failed:",
        emailError.code || emailError.name
      );
    }

    return sendGenericResponse();

  } catch (error) {
    console.error(
      "Forgot Password Error:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ==========================================
// RESET PASSWORD
// ==========================================

const resetPassword = async (req, res) => {
  try {
    const {
      token,
      password,
      confirmPassword,
    } = req.body || {};

    // Validate reset token
    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset link",
      });
    }

    // Validate new password
    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and at most 72 bytes",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const hashedToken = hashResetToken(token);

    // Verify token validity
    const existingUser = await User.findOne({
      resetPasswordToken: hashedToken,

      resetPasswordExpires: {
        $gt: new Date(),
      },

      isActive: true,
    }).select("_id");

    if (!existingUser) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset link",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    // ======================================
    // ATOMIC PASSWORD UPDATE
    // ======================================

    const updatedUser = await User.findOneAndUpdate(
      {
        _id: existingUser._id,

        resetPasswordToken: hashedToken,

        resetPasswordExpires: {
          $gt: new Date(),
        },

        isActive: true,
      },
      {
        $set: {
          password: hashedPassword,
        },

        $unset: {
          resetPasswordToken: 1,
          resetPasswordExpires: 1,
        },

        // Invalidate previous JWT sessions
        $inc: {
          tokenVersion: 1,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedUser) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset link",
      });
    }

    // ======================================
    // PASSWORD CHANGE NOTIFICATION
    // ======================================

    try {
      await sendEmail({
        to: updatedUser.email,

        subject: "Your Bizzconnect password has been changed",

        text: `
Your Bizzconnect password was successfully changed.

If you did not make this change, please secure
your account immediately.
        `,

        html: `
          <div style="
            max-width: 550px;
            margin: auto;
            padding: 30px;
            font-family: Arial, sans-serif;
            background: #f3f3f0;
            color: #171717;
            border-radius: 15px;
          ">

            <h2>Password changed successfully.</h2>

            <p>
              Your Bizzconnect account password has
              been successfully updated.
            </p>

            <p>
              You can now sign in using your new password.
            </p>

            <p>
              If you did not make this change,
              please secure your account immediately.
            </p>

            <strong>Bizzconnect Security</strong>

          </div>
        `,
      });

    } catch (emailError) {
      console.error(
        "Password change notification failed:",
        emailError.code || emailError.name
      );
    }

    return res.status(200).json({
      success: true,
      message:
        "Password reset successful. Please login with your new password.",
    });

  } catch (error) {
    console.error(
      "Reset Password Error:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  registerUser,
  loginUser,
  googleLogin,
  linkGoogleAccount,
  getMe,
  forgotPassword,
  resetPassword,
};