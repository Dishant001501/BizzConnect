const { OAuth2Client } = require("google-auth-library");

// ==========================================
// GOOGLE OAUTH CLIENT
// ==========================================

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);

// ==========================================
// VERIFY GOOGLE ID TOKEN
// ==========================================

const verifyGoogleToken = async (credential) => {
  // Check environment configuration
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error("Google Client ID is not configured");
  }

  // Validate credential
  if (
    typeof credential !== "string" ||
    !credential.trim()
  ) {
    throw new Error("Google credential is required");
  }

  // Verify token with Google
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  // Validate Google user information
  if (!payload || !payload.sub || !payload.email) {
    throw new Error("Invalid Google account information");
  }

  // Check verified email
  if (payload.email_verified !== true) {
    throw new Error("Google email is not verified");
  }

  // Return verified user details
return {
  googleId: payload.sub,
  name: payload.name || payload.email.split("@")[0],
  email: payload.email.trim().toLowerCase(),
  picture: payload.picture || "",
  emailVerified: payload.email_verified,

  emailAuthoritative:
    payload.email.toLowerCase().endsWith("@gmail.com") ||
    (payload.email_verified === true && Boolean(payload.hd)),
};
};

module.exports = {
  verifyGoogleToken,
};