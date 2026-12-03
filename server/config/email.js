const nodemailer = require("nodemailer");

// ========================================
// EMAIL TRANSPORTER CONFIGURATION
// ========================================

const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 30000,
});

// ========================================
// VERIFY EMAIL CONNECTION
// ========================================

const verifyEmailConnection = async () => {
  try {
    await transporter.verify();

    console.log("Email service connected successfully!");

    return true;
  } catch (error) {
    console.error(
      "Email service connection failed:",
      error.message
    );

    return false;
  }
};

// ========================================
// SEND EMAIL
// ========================================

const sendEmail = async ({ to, subject, text, html }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email configuration is missing");
  }

  if (!to || !subject || (!text && !html)) {
    throw new Error("Required email details are missing");
  }

  const mailOptions = {
    from: {
      name: "Bizzconnect",
      address: process.env.EMAIL_USER,
    },
    to,
    subject,
    text,
    html,
  };

  const info = await transporter.sendMail(mailOptions);

  return info;
};

module.exports = {
  sendEmail,
  verifyEmailConnection,
};