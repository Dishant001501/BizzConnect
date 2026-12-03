const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api/auth"
).replace(/\/+$/, "");

// ==========================================
// COMMON API REQUEST FUNCTION
// ==========================================

const apiRequest = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,

      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data || data.success === false) {
      const error = new Error(
        data?.message ||
          "Something went wrong. Please try again."
      );

      error.status = response.status;

      throw error;
    }

    return data;

  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the backend server"
      );
    }

    throw error;
  }
};

// ==========================================
// REGISTER USER
// ==========================================

export const registerUser = async (userData) => {
  return apiRequest("/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

// ==========================================
// LOGIN USER
// ==========================================

export const loginUser = async (credentials) => {
  return apiRequest("/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

// ==========================================
// VERIFY LOGGED-IN USER
// ==========================================

export const getCurrentUser = async (token) => {
  return apiRequest("/me", {
    method: "GET",

    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// ==========================================
// FORGOT PASSWORD
// ==========================================

export const forgotPassword = async (email) => {
  return apiRequest("/forgot-password", {
    method: "POST",

    body: JSON.stringify({
      email: email.trim().toLowerCase(),
    }),
  });
};

// ==========================================
// RESET PASSWORD
// ==========================================

export const resetPassword = async ({
  token,
  password,
  confirmPassword,
}) => {
  return apiRequest("/reset-password", {
    method: "POST",

    body: JSON.stringify({
      token,
      password,
      confirmPassword,
    }),
  });
};

// ==========================================
// GOOGLE LOGIN & REGISTRATION
// ==========================================

export const googleLogin = async ({
  credential,
  role,
  businessName,
  businessType,
}) => {
  return apiRequest("/google", {
    method: "POST",

    body: JSON.stringify({
      credential,
      role,
      businessName,
      businessType,
    }),
  });
};

// ==========================================
// LINK EXISTING ACCOUNT WITH GOOGLE
// ==========================================

export const linkGoogleAccount = async ({
  credential,
  password,
}) => {
  return apiRequest("/google/link", {
    method: "POST",

    body: JSON.stringify({
      credential,
      password,
    }),
  });
};