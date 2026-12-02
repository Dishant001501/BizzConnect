const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/auth";

// Common API Request Function
const apiRequest = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Unable to connect to the backend server");
    }

    throw error;
  }
};

// Register User
export const registerUser = async (userData) => {
  return apiRequest("/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

// Login User
export const loginUser = async (credentials) => {
  return apiRequest("/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

// Verify Logged-in User
export const getCurrentUser = async (token) => {
  return apiRequest("/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};