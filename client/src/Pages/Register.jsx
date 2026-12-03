import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import { Rocket } from "lucide-react";

// COMPONENTS
import AuthForm from "../Components/AuthForm";
import GoogleAuth from "../Components/GoogleAuth";

// AUTH CONTEXT
import { useAuth } from "../Context/AuthContext";

// CSS
import "../Styles/Auth.css";

function Register() {
  const navigate = useNavigate();

  const { register, isAuthenticated } = useAuth();

  // ==========================================
  // REGISTER WITH AUTOMATIC LOGIN
  // ==========================================

  const handleRegister = async (formData) => {

    // Register and automatically authenticate user
    await register(formData);

    // Redirect directly to Home page
    navigate("/", {
      replace: true,
    });
  };

  // ==========================================
  // REDIRECT ALREADY LOGGED-IN USERS
  // ==========================================

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="auth-page">

      <div className="auth-container">

        {/* =====================================
            BRANDING
        ===================================== */}

        <div className="auth-brand">

          <Rocket size={28} />

          <span>BHARAT STARTUP</span>

        </div>

        {/* =====================================
            HEADING
        ===================================== */}

        <div className="auth-heading">

          <span className="auth-eyebrow">
            JOIN OUR ECOSYSTEM
          </span>

          <h1>Create your account.</h1>

          <p>
            Connect with innovative businesses and become
            a part of India's startup ecosystem.
          </p>

        </div>

        {/* =====================================
            NORMAL REGISTRATION FORM
        ===================================== */}

        <AuthForm
          mode="register"
          onSubmit={handleRegister}
        />

        {/* =====================================
            GOOGLE AUTHENTICATION
        ===================================== */}

        <GoogleAuth />

      </div>

    </main>
  );
}

export default Register;