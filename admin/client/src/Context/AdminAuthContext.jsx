import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import {
    loginAdmin,
    getAdminProfile,
    logoutAdmin,
} from "../Services/adminService";

// ========================================
// CREATE ADMIN AUTH CONTEXT
// ========================================

const AdminAuthContext = createContext(null);

const TOKEN_KEY = "bizzconnectAdminToken";

// ========================================
// ADMIN AUTH PROVIDER
// ========================================

export const AdminAuthProvider = ({ children }) => {

    const [admin, setAdmin] = useState(null);

    const [token, setToken] = useState(() =>
        sessionStorage.getItem(TOKEN_KEY)
    );

    const [loading, setLoading] = useState(true);

    // ========================================
    // VERIFY EXISTING ADMIN SESSION
    // ========================================

    useEffect(() => {

        let cancelled = false;

        const verifySession = async () => {

            const savedToken = sessionStorage.getItem(TOKEN_KEY);

            if (!savedToken) {
                setLoading(false);
                return;
            }

            try {

                const response = await getAdminProfile();

                if (cancelled) return;

                if (response.success && response.admin) {

                    setAdmin(response.admin);
                    setToken(savedToken);

                } else {

                    logoutAdmin();
                    setAdmin(null);
                    setToken(null);

                }

            } catch (error) {

                if (cancelled) return;

                console.error(
                    "Admin Session Verification Failed:",
                    error.message
                );

                logoutAdmin();

                setAdmin(null);
                setToken(null);

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }

            }
        };

        verifySession();

        return () => {
            cancelled = true;
        };

    }, []);

    // ========================================
    // ADMIN LOGIN
    // ========================================

    const login = async (email, password) => {

        try {

            const response = await loginAdmin(email, password);

            if (
                response.success &&
                response.token &&
                response.admin
            ) {

                sessionStorage.setItem(
                    TOKEN_KEY,
                    response.token
                );

                setToken(response.token);
                setAdmin(response.admin);

                return {
                    success: true,
                    message: response.message,
                };

            }

            return {
                success: false,
                message: response.message || "Admin login failed",
            };

        } catch (error) {

            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    "Unable to connect to Admin server",
            };

        }

    };

    // ========================================
    // ADMIN LOGOUT
    // ========================================

    const logout = () => {

        logoutAdmin();

        setAdmin(null);
        setToken(null);

    };

    // ========================================
    // CONTEXT VALUES
    // ========================================

    const isAuthenticated = Boolean(
        token && admin && admin.role === "admin"
    );

    const value = {
        admin,
        token,
        loading,
        isAuthenticated,
        login,
        logout,
    };

    return (
        <AdminAuthContext.Provider value={value}>
            {children}
        </AdminAuthContext.Provider>
    );

};

// ========================================
// CUSTOM ADMIN AUTH HOOK
// ========================================

export const useAdminAuth = () => {

    const context = useContext(AdminAuthContext);

    if (!context) {
        throw new Error(
            "useAdminAuth must be used inside AdminAuthProvider"
        );
    }

    return context;

};