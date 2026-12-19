
import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  Rocket,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

// ==========================================
// COMPONENTS
// ==========================================

import AuthForm from "../Components/AuthForm";
import GoogleAuth from "../Components/GoogleAuth";

// ==========================================
// AUTH CONTEXT
// ==========================================

import { useAuth } from "../Context/AuthContext";

// ==========================================
// STYLES
// ==========================================

import "../Styles/Auth.css";
import "../Styles/Register.css";

// ==========================================
// REGISTER PAGE BENEFITS
// ==========================================

const registerBenefits = [
  "Discover innovative businesses",
  "Connect with entrepreneurs",
  "Explore real-world opportunities",
];

// ==========================================
// REGISTER PAGE
// ==========================================

function Register() {

  const navigate = useNavigate();

  const {
    register,
    isAuthenticated,
  } = useAuth();

  // ========================================
  // REGISTER WITH AUTOMATIC LOGIN
  // ========================================

  const handleRegister = async (formData) => {

    // Register and authenticate the user.

    await register(formData);

    // Redirect to Home after registration.

    navigate("/", {

      replace: true,

    });

  };

  // ========================================
  // REDIRECT AUTHENTICATED USERS
  // ========================================

  if (isAuthenticated) {

    return <Navigate to="/" replace />;

  }

  // ========================================
  // PAGE UI
  // ========================================

  return (

    <main className="auth-page register-page">

      <div className="auth-container register-container">

        {/* =====================================
            LEFT SIDE BRANDING PANEL
        ===================================== */}

        <aside className="register-brand-panel">

          {/* DECORATIVE BACKGROUND */}

          <div
            className="register-panel-decoration"
            aria-hidden="true"
          />

          {/* BRAND */}

          <div className="auth-brand register-brand">

            <Rocket size={26} />

            <span>BHARAT STARTUP</span>

          </div>

          {/* ===================================
              BRANDING CONTENT
          =================================== */}

          <div className="register-brand-content">

            <div className="register-brand-eyebrow">

              <span className="register-brand-dot" />

              JOIN OUR ECOSYSTEM

            </div>

            <h2>

              Your next
              <br />

              opportunity
              <br />

              <span>starts here.</span>

            </h2>

            <p>

              Connect with innovative businesses
              and become a part of India's growing
              startup ecosystem.

            </p>

            {/* BENEFITS */}

            <div className="register-benefits">

              {registerBenefits.map((benefit) => (

                <div
                  className="register-benefit"
                  key={benefit}
                >

                  <CheckCircle2
                    size={17}
                    aria-hidden="true"
                  />

                  <span>{benefit}</span>

                </div>

              ))}

            </div>

          </div>

          {/* BRAND PANEL BOTTOM */}

          <div className="register-panel-bottom">

            <span>

              DISCOVER. CONNECT. GROW.

            </span>

            <ArrowUpRight
              size={19}
              aria-hidden="true"
            />

          </div>

        </aside>

        {/* =====================================
            RIGHT SIDE REGISTRATION FORM
        ===================================== */}

        <section
          className="register-form-panel"
          aria-labelledby="register-title"
        >

          {/* FORM HEADING */}

          <div className="auth-heading register-heading">

            <span className="auth-eyebrow">

              GET STARTED

            </span>

            <h1 id="register-title">

              Create your account.

            </h1>

            <p>

              Choose your account type and enter
              your details to get started.

            </p>

          </div>

          {/* ===================================
              EXISTING REGISTRATION FORM
          =================================== */}

          <AuthForm
            mode="register"
            onSubmit={handleRegister}
          />

          {/* ===================================
              EXISTING GOOGLE AUTHENTICATION
          =================================== */}

          <div className="register-google-section">

            <GoogleAuth />

          </div>

        </section>

      </div>

    </main>

  );

}

export default Register;
