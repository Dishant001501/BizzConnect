import { useState } from "react";

import { Navigate } from "react-router-dom";

import {
    ShieldCheck,
    LockKeyhole,
    Mail,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import { useAdminAuth } from "../Context/AdminAuthContext";

import "../Styles/AdminLogin.css";

function AdminLogin() {

    const {
        login,
        loading,
        isAuthenticated,
    } = useAdminAuth();

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");

    // ========================================
    // HANDLE ADMIN LOGIN
    // ========================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (submitting) return;

        setError("");

        if (!email.trim() || !password) {

            setError("Please enter your email and password.");

            return;
        }

        setSubmitting(true);

        try {

            const result = await login(
                email.trim(),
                password
            );

            if (!result.success) {

                setError(
                    result.message || "Unable to sign in."
                );

            }

        } catch (error) {

            setError("Something went wrong. Please try again.");

        } finally {

            setSubmitting(false);

        }

    };

    // ========================================
    // CHECK EXISTING SESSION
    // ========================================

    if (loading) {

        return (
            <div className="admin-session-loader">

                <LoaderCircle size={32} />

                <p>Verifying admin session...</p>

            </div>
        );

    }

    // ========================================
    // REDIRECT AUTHENTICATED ADMIN
    // ========================================

    if (isAuthenticated) {

        return <Navigate to="/dashboard" replace />;

    }

    return (
        <main className="admin-login-page">

            {/* ========================================
                LEFT BRANDING SECTION
            ======================================== */}

            <section className="admin-login-brand">

                <div className="admin-brand-top">

                    <div className="admin-login-logo">
                        Bizz<span>Connect.</span>
                    </div>

                    <div className="admin-brand-label">

                        <span />

                        ADMINISTRATION PORTAL

                    </div>

                </div>

                {/* SECURITY GRAPHIC */}

                <div
                    className="admin-login-visual"
                    aria-hidden="true"
                >

                    <div className="admin-orbit admin-orbit-one" />

                    <div className="admin-orbit admin-orbit-two" />

                    <div className="admin-orbit admin-orbit-three" />

                    <div className="admin-security-icon">

                        <ShieldCheck
                            size={65}
                            strokeWidth={1.5}
                        />

                    </div>

                </div>

                {/* BRAND CONTENT */}

                <div className="admin-brand-content">

                    <h1>
                        Manage the
                        <br />
                        <span>ecosystem.</span>
                    </h1>

                    <p>
                        One workspace. Complete control over
                        your platform, businesses, problems
                        and published stories.
                    </p>

                </div>

                <div className="admin-brand-footer">

                    <ShieldCheck size={18} />

                    Authorized administrators only

                </div>

            </section>

            {/* ========================================
                RIGHT LOGIN SECTION
            ======================================== */}

            <section className="admin-login-section">

                <div className="admin-login-wrapper">

                    <div className="admin-login-lock">

                        <LockKeyhole
                            size={27}
                            strokeWidth={1.8}
                        />

                    </div>

                    <div className="admin-login-heading">

                        <span>ADMIN ACCESS</span>

                        <h2>Welcome back.</h2>

                        <p>
                            Sign in to your admin workspace.
                        </p>

                    </div>

                    {/* ERROR MESSAGE */}

                    {error && (

                        <div
                            className="admin-login-error"
                            role="alert"
                        >

                            <AlertCircle size={18} />

                            <span>{error}</span>

                        </div>

                    )}

                    {/* LOGIN FORM */}

                    <form
                        className="admin-login-form"
                        onSubmit={handleSubmit}
                    >

                        {/* EMAIL FIELD */}

                        <div className="admin-form-group">

                            <label htmlFor="admin-email">
                                ADMIN EMAIL
                            </label>

                            <div className="admin-input-wrapper">

                                <Mail
                                    size={19}
                                    strokeWidth={1.7}
                                />

                                <input
                                    id="admin-email"
                                    type="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    placeholder="Enter your admin email"
                                    autoComplete="username"
                                    maxLength={80}
                                    disabled={submitting}
                                    required
                                />

                            </div>

                        </div>

                        {/* PASSWORD FIELD */}

                        <div className="admin-form-group">

                            <label htmlFor="admin-password">
                                PASSWORD
                            </label>

                            <div className="admin-input-wrapper">

                                <LockKeyhole
                                    size={19}
                                    strokeWidth={1.7}
                                />

                                <input
                                    id="admin-password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    disabled={submitting}
                                    required
                                />

                                <button
                                    type="button"
                                    className="admin-password-toggle"
                                    onClick={() =>
                                        setShowPassword(
                                            (previous) => !previous
                                        )
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    aria-pressed={showPassword}
                                >

                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}

                                </button>

                            </div>

                        </div>

                        {/* LOGIN BUTTON */}

                        <button
                            type="submit"
                            className="admin-login-button"
                            disabled={submitting}
                        >

                            {submitting ? (

                                <>
                                    <LoaderCircle
                                        size={20}
                                        className="admin-login-spinner"
                                    />

                                    Signing in...
                                </>

                            ) : (

                                <>
                                    Sign in to dashboard

                                    <ArrowRight size={20} />
                                </>

                            )}

                        </button>

                    </form>

                    {/* SECURITY NOTE */}

                    <div className="admin-login-security">

                        <ShieldCheck size={16} />

                        Restricted access · Secure authentication

                    </div>

                </div>

                <div className="admin-login-copyright">

                    © {new Date().getFullYear()} BizzConnect.
                    All rights reserved.

                </div>

            </section>

        </main>
    );
}

export default AdminLogin;