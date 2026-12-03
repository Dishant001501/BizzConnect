import { useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  Mail,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { forgotPassword } from "../Services/authService.js";

import "../Styles/PasswordReset.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // ========================================
  // HANDLE EMAIL CHANGE
  // ========================================

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setError("");
  };

  // ========================================
  // HANDLE FORM SUBMISSION
  // ========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    // Email validation
    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      await forgotPassword(normalizedEmail);

      setEmail(normalizedEmail);
      setSuccess(true);

    } catch (err) {
      setError(
        err.message ||
          "Unable to send reset link. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // RESET FORM
  // ========================================

  const handleTryAgain = () => {
    setSuccess(false);
    setError("");
  };

  return (
    <main className="password-reset-page">

      <div className="password-reset-container">

        {/* BACK TO LOGIN */}

        <Link
          to="/login"
          className="password-back-link"
        >
          <ArrowLeft size={17} />
          Back to Login
        </Link>

        <div className="password-reset-card">

          {success ? (

            /* ========================================
               SUCCESS STATE
            ======================================== */

            <div className="password-success-content">

              <div className="password-success-icon">
                <CheckCircle2 size={42} />
              </div>

              <span className="password-eyebrow">
                PASSWORD RESET REQUEST
              </span>

              <h1>Check your email.</h1>

              <p className="password-description">
                If an account exists for the email
                address below, you will receive a
                password reset link.
              </p>

              <div className="password-email-preview">
                <Mail size={20} />
                <strong>{email}</strong>
              </div>

              <div className="password-security-note">

                <ShieldCheck size={20} />

                <p>
                  The reset link expires in 15 minutes.
                  Remember to check your spam folder
                  if you cannot find the email.
                </p>

              </div>

              <Link
                to="/login"
                className="password-primary-btn"
              >
                Back to Login
                <ArrowUpRight size={19} />
              </Link>

              <button
                type="button"
                className="password-text-btn"
                onClick={handleTryAgain}
              >
                Didn't receive the email? Try again
              </button>

            </div>

          ) : (

            /* ========================================
               FORGOT PASSWORD FORM
            ======================================== */

            <>

              <div className="password-heading-icon">
                <LockKeyhole size={30} />
              </div>

              <span className="password-eyebrow">
                ACCOUNT RECOVERY
              </span>

              <h1>
                Forgot your
                <span> password?</span>
              </h1>

              <p className="password-description">
                No worries. Enter your registered email
                address to request a secure password
                reset link.
              </p>

              <form
                className="password-reset-form"
                onSubmit={handleSubmit}
                aria-busy={loading}
              >

                {/* EMAIL INPUT */}

                <div className="password-form-group">

                  <label htmlFor="resetEmail">
                    Email Address
                  </label>

                  <div className="password-input-wrapper">

                    <Mail size={19} />

                    <input
                      id="resetEmail"
                      type="email"
                      name="email"
                      placeholder="Enter your registered email"
                      value={email}
                      onChange={handleEmailChange}
                      autoComplete="email"
                      maxLength={254}
                      disabled={loading}
                      required
                    />

                  </div>

                </div>

                {/* ERROR MESSAGE */}

                {error && (
                  <div
                    className="password-error-alert"
                    role="alert"
                  >
                    <AlertCircle size={19} />
                    <span>{error}</span>
                  </div>
                )}

                {/* SUBMIT BUTTON */}

                <button
                  type="submit"
                  className="password-primary-btn"
                  disabled={loading}
                >

                  {loading ? (
                    <>
                      <LoaderCircle
                        size={20}
                        className="password-spinner"
                      />
                      Sending Reset Link...
                    </>
                  ) : (
                    <>
                      Send Reset Link
                      <ArrowUpRight size={19} />
                    </>
                  )}

                </button>

              </form>

              {/* SECURITY MESSAGE */}

              <div className="password-security-note">

                <ShieldCheck size={20} />

                <p>
                  Your password will remain unchanged
                  until you successfully complete
                  the reset process.
                </p>

              </div>

              {/* LOGIN LINK */}

              <div className="password-bottom-text">

                Remember your password?{" "}

                <Link to="/login">
                  Sign In
                </Link>

              </div>

            </>

          )}

        </div>

        <p className="password-footer-text">
          BIZZCONNECT · SECURE ACCOUNT RECOVERY
        </p>

      </div>

    </main>
  );
}

export default ForgotPassword;