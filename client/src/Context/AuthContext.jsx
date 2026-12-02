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
  // REGISTER
  // ==========================================

  const register = async (userData) => {
    const response = await registerUser(userData);

    return response;
  };

  // ==========================================
  // LOGIN
  // ==========================================

  const login = async (credentials) => {
    const response = await loginUser(credentials);

    sessionStorage.setItem(
      "bizzconnectToken",
      response.token
    );

    setToken(response.token);
    setUser(response.user);

    return response;
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    sessionStorage.removeItem("bizzconnectToken");

    setToken(null);
    setUser(null);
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
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom Authentication Hook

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