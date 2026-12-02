import {
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { Rocket, CheckCircle } from "lucide-react";

import AuthForm from "../Components/AuthForm";
import { useAuth } from "../Context/AuthContext";

import "../Styles/Auth.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, isAuthenticated } = useAuth();

  // Registration success message
  const successMessage = location.state?.message;

  // Handle Login
  const handleLogin = async (credentials) => {
    await login(credentials);

    // Redirect to Home after successful login
    navigate("/", {
      replace: true,
    });
  };

  // Redirect already logged-in users
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="auth-page">
      <div className="auth-container">

        {/* Branding */}
        <div className="auth-brand">
          <Rocket size={28} />
          <span>BHARAT STARTUP</span>
        </div>

        {/* Heading */}
        <div className="auth-heading">
          <span className="auth-eyebrow">
            WELCOME BACK
          </span>

          <h1>Sign in to your account.</h1>

          <p>
            Discover opportunities, connect with businesses
            and explore India's startup ecosystem.
          </p>
        </div>

        {/* Registration Success Message */}
        {successMessage && (
          <div className="auth-success" role="status">
            <CheckCircle size={20} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <AuthForm
          mode="login"
          onSubmit={handleLogin}
        />

      </div>
    </main>
  );
}

export default Login;