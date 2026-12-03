import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  googleLogin,
  linkGoogleAccount,
} from "../Services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(() =>
    sessionStorage.getItem("bizzconnectToken")
  );

  const [loading, setLoading] = useState(true);

  // ==========================================
  // VERIFY EXISTING LOGIN SESSION
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const verifyUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser(token);

        if (!cancelled) {
          setUser(response.user);
        }

      } catch (error) {
        if (!cancelled) {
          sessionStorage.removeItem("bizzconnectToken");

          setToken(null);
          setUser(null);
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    verifyUser();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // ==========================================
  // SAVE AUTHENTICATION SESSION
  // ==========================================

  const saveAuthSession = (response) => {
    if (
      typeof response?.token !== "string" ||
      !response.token ||
      !response.user
    ) {
      throw new Error("Invalid authentication response");
    }

    sessionStorage.setItem(
      "bizzconnectToken",
      response.token
    );

    setToken(response.token);
    setUser(response.user);
    setLoading(false);

    return response;
  };

  // ==========================================
  // REGISTER WITH AUTOMATIC LOGIN
  // ==========================================

  const register = async (userData) => {
    const response = await registerUser(userData);

    // Automatically save session after registration
    return saveAuthSession(response);
  };

  // ==========================================
  // NORMAL EMAIL & PASSWORD LOGIN
  // ==========================================

  const login = async (credentials) => {
    const response = await loginUser(credentials);

    return saveAuthSession(response);
  };

  // ==========================================
  // GOOGLE LOGIN & REGISTRATION
  // ==========================================

  const loginWithGoogle = async ({
    credential,
    role,
    businessName,
    businessType,
  }) => {
    const response = await googleLogin({
      credential,
      role,
      businessName,
      businessType,
    });

    // New Google user needs account type selection
    if (response.requiresRoleSelection) {
      return response;
    }

    // Existing account needs secure account linking
    if (response.requiresAccountLinking) {
      return response;
    }

    // Save session after successful Google authentication
    return saveAuthSession(response);
  };

  // ==========================================
  // CONNECT EXISTING ACCOUNT WITH GOOGLE
  // ==========================================

  const connectGoogleAccount = async ({
    credential,
    password,
  }) => {
    const response = await linkGoogleAccount({
      credential,
      password,
    });

    return saveAuthSession(response);
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    sessionStorage.removeItem("bizzconnectToken");

    setToken(null);
    setUser(null);
    setLoading(false);
  };

  // ==========================================
  // AUTHENTICATION VALUES
  // ==========================================

  const value = {
    user,
    token,
    loading,

    isAuthenticated: Boolean(user && token),

    isNormalUser: user?.role === "user",

    isBusinessOwner: user?.role === "businessOwner",

    register,
    login,
    loginWithGoogle,
    connectGoogleAccount,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ==========================================
// CUSTOM AUTHENTICATION HOOK
// ==========================================

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}

export default AuthContext;