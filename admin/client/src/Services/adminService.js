
import axios from "axios";

// ========================================
// ADMIN API CONFIGURATION
// ========================================

const adminAPI = axios.create({

    baseURL: import.meta.env.VITE_ADMIN_API_URL,

    timeout: 15000,

    // Do not force application/json globally.
    //
    // Axios automatically handles:
    // JSON requests
    // Multipart image uploads

});

// ========================================
// ATTACH ADMIN JWT TOKEN
// ========================================

adminAPI.interceptors.request.use(

    (config) => {

        const token = sessionStorage.getItem(
            "bizzconnectAdminToken"
        );

        if (token) {

            config.headers.Authorization =
                `Bearer ${token}`;

        }

        // ====================================
        // HANDLE MULTIPART FORM DATA
        // ====================================

        if (config.data instanceof FormData) {

            // Allow the browser to generate
            // the correct multipart boundary.

            config.headers.delete("Content-Type");

        }

        return config;

    },

    (error) => Promise.reject(error)

);

// ========================================
// ADMIN LOGIN
// ========================================

export const loginAdmin = async (
    email,
    password
) => {

    const response = await adminAPI.post(
        "/auth/login",
        {
            email,
            password,
        }
    );

    return response.data;

};

// ========================================
// GET ADMIN PROFILE
// ========================================

export const getAdminProfile = async () => {

    const response = await adminAPI.get(
        "/auth/me"
    );

    return response.data;

};

// ========================================
// ADMIN LOGOUT
// ========================================

export const logoutAdmin = () => {

    sessionStorage.removeItem(
        "bizzconnectAdminToken"
    );

};

// ========================================
// SERVER HEALTH CHECK
// ========================================

export const checkAdminHealth = async () => {

    const response = await adminAPI.get(
        "/health"
    );

    return response.data;

};

// ========================================
// GET DASHBOARD STATISTICS
// ========================================

export const getDashboardStats = async (
    signal
) => {

    const response = await adminAPI.get(
        "/dashboard/stats",
        {
            signal,
        }
    );

    return response.data;

};

// ========================================
// EXPORT ADMIN API
// ========================================

export default adminAPI;
