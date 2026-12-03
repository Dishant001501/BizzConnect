import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { resetPassword } from "../Services/authService.js";

import "../Styles/PasswordReset.css";

function ResetPassword() {
  const [searchParams, setSearchParams] = useSearchParams();

  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // =========================================
  // VALIDATE RESET TOKEN FORMAT
  // =========================================

  const isValidToken = /^[a-f0-9]{64}$/.test(token);

  // =========================================
  // HANDLE PASSWORD RESET
  // =========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    // Validate token
    if (!isValidToken) {
      setError("Invalid password reset link.");
      return;
    }

    // Validate password length
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // Match backend bcrypt password limit
    if (new TextEncoder().encode(password).length > 72) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    // Confirm password validation
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await resetPassword({
        token,
        password,
        confirmPassword,
      });

      setSuccess(true);

      // Clear password fields
      setPassword("");
      setConfirmPassword("");

      // Remove used token from URL
      setSearchParams({}, { replace: true });

    } catch (err) {
      setError(
        err.message ||
          "Unable to reset your password. Please try again."
      );

    } finally {
      setLoading(false);
    }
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

            /* =====================================
               PASSWORD RESET SUCCESS
            ===================================== */

            <div className="password-success-content">

              <div className="password-success-icon">
                <CheckCircle2 size={42} />
              </div>

              <span className="password-eyebrow">
                PASSWORD UPDATED
              </span>

              <h1>Password reset successful.</h1>

              <p className="password-description">
                Your password has been successfully
                updated. You can now sign in using
                your new password.
              </p>

              <div className="password-security-note">

                <ShieldCheck size={20} />

                <p>
                  For your security, your previous
                  login sessions are no longer valid.
                </p>

              </div>

              <Link
                to="/login"
                className="password-primary-btn"
              >
                Continue to Login
                <ArrowUpRight size={19} />
              </Link>

            </div>

          ) : !isValidToken ? (

            /* =====================================
               INVALID RESET LINK
            ===================================== */

            <div className="password-success-content">

              <div className="password-invalid-icon">
                <AlertCircle size={42} />
              </div>

              <span className="password-eyebrow">
                ACCOUNT RECOVERY
              </span>

              <h1>Invalid reset link.</h1>

              <p className="password-description">
                This password reset link is invalid
                or incomplete. Please request a new
                password reset link.
              </p>

              <Link
                to="/forgot-password"
                className="password-primary-btn"
              >
                Request New Link
                <ArrowUpRight size={19} />
              </Link>

              <Link
                to="/login"
                className="password-text-btn"
              >
                Return to Login
              </Link>

            </div>

          ) : (

            /* =====================================
               RESET PASSWORD FORM
            ===================================== */

            <>

              <div className="password-heading-icon">
                <LockKeyhole size={30} />
              </div>

              <span className="password-eyebrow">
                SECURE ACCOUNT RECOVERY
              </span>

              <h1>
                Create a new
                <span> password.</span>
              </h1>

              <p className="password-description">
                Choose a strong new password to
                securely access your account.
              </p>

              <form
                className="password-reset-form"
                onSubmit={handleSubmit}
                aria-busy={loading}
              >

                {/* NEW PASSWORD */}

                <div className="password-form-group">

                  <label htmlFor="newPassword">
                    New Password
                  </label>

                  <div className="password-input-wrapper">

                    <LockKeyhole size={19} />

                    <input
                      id="newPassword"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError("");
                      }}
                      autoComplete="new-password"
                      disabled={loading}
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>

                  </div>

                  <span className="password-input-hint">
                    Must contain at least 8 characters.
                  </span>

                </div>

                {/* CONFIRM PASSWORD */}

                <div className="password-form-group">

                  <label htmlFor="confirmPassword">
                    Confirm Password
                  </label>

                  <div className="password-input-wrapper">

                    <LockKeyhole size={19} />

                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError("");
                      }}
                      autoComplete="new-password"
                      disabled={loading}
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword
                        )
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>

                  </div>

                  {/* PASSWORD MATCH MESSAGE */}

                  {confirmPassword && (
                    <span
                      className={
                        password === confirmPassword
                          ? "password-match-success"
                          : "password-match-error"
                      }
                    >
                      {password === confirmPassword
                        ? "Passwords match"
                        : "Passwords do not match"}
                    </span>
                  )}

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
                      Resetting Password...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <ArrowUpRight size={19} />
                    </>
                  )}

                </button>

              </form>

              {/* SECURITY NOTE */}

              <div className="password-security-note">

                <ShieldCheck size={20} />

                <p>
                  This reset link can only be used once
                  and expires after 15 minutes.
                </p>

              </div>

              <div className="password-bottom-text">

                Link expired?{" "}

                <Link to="/forgot-password">
                  Request a new link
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

export default ResetPassword;