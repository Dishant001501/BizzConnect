import { useRef, useState } from "react";

import { GoogleLogin } from "@react-oauth/google";

import { useNavigate } from "react-router-dom";

import {
  User,
  Building2,
  ArrowUpRight,
  ArrowLeft,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../Context/AuthContext";

import "../Styles/GoogleAuth.css";

// ==========================================
// BUSINESS TYPES
// ==========================================

const businessTypes = [
  "Product Based",
  "Service Based",
  "Product and Service Based",
  "Other",
];

// ==========================================
// GOOGLE AUTH COMPONENT
// ==========================================

function GoogleAuth() {
  const navigate = useNavigate();

  const {
    loginWithGoogle,
    connectGoogleAccount,
  } = useAuth();

  const [step, setStep] = useState("google");

  const [credential, setCredential] = useState("");

  const [googleProfile, setGoogleProfile] =
    useState(null);

  const [role, setRole] = useState("");

  const [businessName, setBusinessName] =
    useState("");

  const [businessType, setBusinessType] =
    useState("");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const requestInProgress = useRef(false);

  // ==========================================
  // RESET GOOGLE AUTH STATE
  // ==========================================

  const resetGoogleAuth = () => {
    setStep("google");
    setCredential("");
    setGoogleProfile(null);

    setRole("");
    setBusinessName("");
    setBusinessType("");

    setPassword("");
    setShowPassword(false);

    setError("");
  };

  // ==========================================
  // HANDLE BACKEND AUTH RESPONSE
  // ==========================================

  const handleAuthResponse = (response) => {
    setPassword("");

    // New Google user
    if (response.requiresRoleSelection) {
      setGoogleProfile(response.googleProfile);
      setStep("role");

      return;
    }

    // Existing password-based account
    if (response.requiresAccountLinking) {
      setGoogleProfile(response.googleProfile);
      setStep("link");

      return;
    }

    // Authentication completed
    if (!response.token || !response.user) {
      throw new Error(
        "Invalid authentication response."
      );
    }

    resetGoogleAuth();

    navigate("/", {
      replace: true,
    });
  };

  // ==========================================
  // COMMON REQUEST HANDLER
  // ==========================================

  const executeRequest = async (request) => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;

    setLoading(true);
    setError("");

    try {
      const response = await request();

      handleAuthResponse(response);

    } catch (err) {
      setError(
        err.message ||
          "Authentication failed. Please try again."
      );

    } finally {
      requestInProgress.current = false;

      setLoading(false);
      setPassword("");
    }
  };

  // ==========================================
  // GOOGLE SIGN-IN SUCCESS
  // ==========================================

  const handleGoogleSuccess = async (
    credentialResponse
  ) => {
    if (requestInProgress.current) return;

    const googleCredential =
      credentialResponse?.credential;

    if (!googleCredential) {
      setError(
        "Google did not return a valid credential."
      );

      return;
    }

    setCredential(googleCredential);

    await executeRequest(() =>
      loginWithGoogle({
        credential: googleCredential,
      })
    );
  };

  // ==========================================
  // GOOGLE SIGN-IN ERROR
  // ==========================================

  const handleGoogleError = () => {
    setError(
      "Google sign-in failed. Please try again."
    );
  };

  // ==========================================
  // COMPLETE NEW GOOGLE REGISTRATION
  // ==========================================

  const handleRoleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!credential) {
      setError("Please sign in with Google again.");
      return;
    }

    if (!["user", "businessOwner"].includes(role)) {
      setError("Please select your account type.");
      return;
    }

    if (role === "businessOwner") {
      if (!businessName.trim()) {
        setError("Please enter your business name.");
        return;
      }

      if (businessName.trim().length > 100) {
        setError(
          "Business name cannot exceed 100 characters."
        );

        return;
      }

      if (!businessTypes.includes(businessType)) {
        setError("Please select your business type.");
        return;
      }
    }

    await executeRequest(() =>
      loginWithGoogle({
        credential,
        role,

        businessName:
          role === "businessOwner"
            ? businessName.trim()
            : undefined,

        businessType:
          role === "businessOwner"
            ? businessType
            : undefined,
      })
    );
  };

  // ==========================================
  // LINK EXISTING ACCOUNT
  // ==========================================

  const handleLinkSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!credential) {
      setError("Please sign in with Google again.");
      return;
    }

    if (!password) {
      setError("Please enter your existing password.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Please enter a valid password.");
      return;
    }

    await executeRequest(() =>
      connectGoogleAccount({
        credential,
        password,
      })
    );
  };

  return (
    <section
      className="google-auth-section"
      aria-busy={loading}
    >

      {/* =====================================
          DIVIDER
      ===================================== */}

      <div className="google-auth-divider">
        <span>OR CONTINUE WITH</span>
      </div>

      {/* =====================================
          GOOGLE LOGIN BUTTON
      ===================================== */}

      {step === "google" && (
        <div className="google-auth-button-wrapper">

          {loading ? (
            <div
              className="google-auth-loading"
              role="status"
            >
              <LoaderCircle
                size={20}
                className="google-auth-spinner"
              />

              Verifying Google account...
            </div>
          ) : (
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="outline"
              size="large"
              shape="rectangular"
              text="continue_with"
              logo_alignment="left"
              ux_mode="popup"
            />
          )}

        </div>
      )}

      {/* =====================================
          GOOGLE PROFILE
      ===================================== */}

      {step !== "google" && googleProfile && (
        <div className="google-auth-profile">

          <div className="google-profile-avatar">
            {googleProfile.name
              ?.charAt(0)
              .toUpperCase() || "G"}
          </div>

          <div className="google-profile-details">
            <strong>{googleProfile.name}</strong>
            <span>{googleProfile.email}</span>
          </div>

          <ShieldCheck size={21} />

        </div>
      )}

      {/* =====================================
          ACCOUNT TYPE SELECTION
      ===================================== */}

      {step === "role" && (
        <form
          className="google-auth-form"
          onSubmit={handleRoleSubmit}
        >

          <div className="google-auth-heading">
            <h2>Choose your account type.</h2>

            <p>
              Tell us how you want to use Bizzconnect.
            </p>
          </div>

          <div
            className="google-role-options"
            role="group"
            aria-label="Account type"
          >

            {/* NORMAL USER */}

            <button
              type="button"
              className={`google-role-card ${
                role === "user" ? "active" : ""
              }`}
              aria-pressed={role === "user"}
              disabled={loading}
              onClick={() => {
                setRole("user");
                setError("");
              }}
            >
              <User size={25} />

              <strong>Normal User</strong>

              <span>
                Explore startups and discover
                opportunities.
              </span>
            </button>

            {/* BUSINESS OWNER */}

            <button
              type="button"
              className={`google-role-card ${
                role === "businessOwner"
                  ? "active"
                  : ""
              }`}
              aria-pressed={role === "businessOwner"}
              disabled={loading}
              onClick={() => {
                setRole("businessOwner");
                setError("");
              }}
            >
              <Building2 size={25} />

              <strong>Business Owner</strong>

              <span>
                List your business and connect
                with opportunities.
              </span>
            </button>

          </div>

          {/* BUSINESS OWNER FIELDS */}

          {role === "businessOwner" && (
            <div className="google-business-fields">

              <div className="google-form-group">

                <label htmlFor="googleBusinessName">
                  Business Name
                </label>

                <input
                  id="googleBusinessName"
                  type="text"
                  placeholder="Enter your business name"
                  value={businessName}
                  onChange={(e) =>
                    setBusinessName(e.target.value)
                  }
                  maxLength={100}
                  disabled={loading}
                  required
                />

              </div>

              <div className="google-form-group">

                <label htmlFor="googleBusinessType">
                  Business Type
                </label>

                <select
                  id="googleBusinessType"
                  value={businessType}
                  onChange={(e) =>
                    setBusinessType(e.target.value)
                  }
                  disabled={loading}
                  required
                >
                  <option value="">
                    Select business type
                  </option>

                  {businessTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

              </div>

            </div>
          )}

          {/* COMPLETE REGISTRATION */}

          <button
            type="submit"
            className="google-auth-primary-btn"
            disabled={loading || !role}
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={19}
                  className="google-auth-spinner"
                />

                Creating Account...
              </>
            ) : (
              <>
                Create Account
                <ArrowUpRight size={19} />
              </>
            )}
          </button>

        </form>
      )}

      {/* =====================================
          EXISTING ACCOUNT LINKING
      ===================================== */}

      {step === "link" && (
        <form
          className="google-auth-form"
          onSubmit={handleLinkSubmit}
        >

          <div className="google-auth-heading">

            <h2>Connect your account.</h2>

            <p>
              An account already exists with this
              email. Enter your current Bizzconnect
              password to securely connect Google.
            </p>

          </div>

          <div className="google-form-group">

            <label htmlFor="googleLinkPassword">
              Existing Password
            </label>

            <div className="google-password-wrapper">

              <LockKeyhole size={18} />

              <input
                id="googleLinkPassword"
                type={
                  showPassword ? "text" : "password"
                }
                placeholder="Enter your password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                autoComplete="current-password"
                disabled={loading}
                required
              />

              <button
                type="button"
                className="google-password-toggle"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>

          </div>

          <div className="google-security-note">

            <ShieldCheck size={20} />

            <p>
              Your existing account, role and
              business details will remain unchanged.
            </p>

          </div>

          <button
            type="submit"
            className="google-auth-primary-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={19}
                  className="google-auth-spinner"
                />

                Connecting Account...
              </>
            ) : (
              <>
                Connect & Sign In
                <ArrowUpRight size={19} />
              </>
            )}
          </button>

        </form>
      )}

      {/* =====================================
          ERROR MESSAGE
      ===================================== */}

      {error && (
        <div
          className="google-auth-error"
          role="alert"
        >
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* =====================================
          BACK BUTTON
      ===================================== */}

      {step !== "google" && (
        <button
          type="button"
          className="google-auth-back-btn"
          onClick={resetGoogleAuth}
          disabled={loading}
        >
          <ArrowLeft size={16} />
          Use another Google account
        </button>
      )}

    </section>
  );
}

export default GoogleAuth;