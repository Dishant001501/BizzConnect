import { Navigate, useNavigate } from "react-router-dom";
import { Rocket } from "lucide-react";

import AuthForm from "../Components/AuthForm";
import { useAuth } from "../Context/AuthContext";

import "../Styles/Auth.css";

function Register() {
  const navigate = useNavigate();

  const { register, isAuthenticated } = useAuth();

  // Register user
  const handleRegister = async (formData) => {
    await register(formData);

    // Redirect to login after successful registration
    navigate("/login", {
      replace: true,
      state: {
        message: "Account created successfully. Please sign in.",
      },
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
            JOIN OUR ECOSYSTEM
          </span>

          <h1>Create your account.</h1>

          <p>
            Connect with innovative businesses and become
            a part of India's startup ecosystem.
          </p>
        </div>

        {/* Registration Form */}
        <AuthForm
          mode="register"
          onSubmit={handleRegister}
        />

      </div>
    </main>
  );
}

export default Register;