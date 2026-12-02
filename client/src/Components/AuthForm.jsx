import { useState } from "react";
import {
  User,
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  BriefcaseBusiness,
} from "lucide-react";

import { Link } from "react-router-dom";

function AuthForm({ mode = "login", onSubmit }) {
  const isRegister = mode === "register";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    businessType: "",
    businessName: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isBusinessOwner =
    isRegister && formData.role === "businessOwner";

  const businessTypes = [
    "Product Based",
    "Service Based",
    "Product and Service Based",
    "Other",
  ];

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // HANDLE ROLE SELECTION
  const handleRoleChange = (role) => {
    setFormData((prev) => ({
      ...prev,
      role,
      businessName: "",
      businessType: "",
    }));

    setError("");
  };

  // HANDLE FORM SUBMISSION
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      let data;

      if (isRegister) {
        data = {
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role: formData.role,
        };

        if (isBusinessOwner) {
          data.businessType = formData.businessType;
          data.businessName = formData.businessName.trim();
        }
      } else {
        data = {
          email: formData.email.trim(),
          password: formData.password,
        };
      }

      await onSubmit(data);
    } catch (error) {
      setError(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="auth-form"
      onSubmit={handleSubmit}
    >

      {/* ACCOUNT TYPE */}
      {isRegister && (
        <div className="auth-role-section">
          <label>Account Type</label>

          <div className="auth-role-options">

            {/* NORMAL USER */}
            <button
              type="button"
              disabled={loading}
              className={`auth-role-card ${
                formData.role === "user" ? "active" : ""
              }`}
              onClick={() => handleRoleChange("user")}
              aria-pressed={formData.role === "user"}
            >
              <User size={24} />
              <strong>Normal User</strong>
              <span>Explore & submit problems</span>
            </button>

            {/* BUSINESS OWNER */}
            <button
              type="button"
              disabled={loading}
              className={`auth-role-card ${
                formData.role === "businessOwner"
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                handleRoleChange("businessOwner")
              }
              aria-pressed={
                formData.role === "businessOwner"
              }
            >
              <Building2 size={24} />
              <strong>Business Owner</strong>
              <span>Grow your business</span>
            </button>

          </div>
        </div>
      )}

      {/* FULL NAME / BUSINESS OWNER NAME */}
      {isRegister && (
        <div className="auth-field">
          <label htmlFor="auth-name">
            {isBusinessOwner
              ? "Business Owner Name"
              : "Full Name"}
          </label>

          <div className="auth-input-wrapper">
            <User size={19} />

            <input
              id="auth-name"
              type="text"
              name="name"
              placeholder={
                isBusinessOwner
                  ? "Enter business owner name"
                  : "Enter your full name"
              }
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>
        </div>
      )}

      {/* EMAIL / BUSINESS EMAIL */}
      <div className="auth-field">
        <label htmlFor="auth-email">
          {isBusinessOwner
            ? "Business Email"
            : "Email Address"}
        </label>

        <div className="auth-input-wrapper">
          <Mail size={19} />

          <input
            id="auth-email"
            type="email"
            name="email"
            placeholder={
              isBusinessOwner
                ? "Enter your business email"
                : "Enter your email"
            }
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </div>
      </div>

      {/* BUSINESS TYPE */}
      {isBusinessOwner && (
        <div className="auth-field">
          <label htmlFor="auth-business-type">
            Business Type
          </label>

          <div className="auth-input-wrapper">
            <BriefcaseBusiness size={19} />

            <select
              id="auth-business-type"
              name="businessType"
              value={formData.businessType}
              onChange={handleChange}
              required
            >
              <option value="" disabled>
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

      {/* BUSINESS NAME */}
      {isBusinessOwner && (
        <div className="auth-field">
          <label htmlFor="auth-business-name">
            Business Name
          </label>

          <div className="auth-input-wrapper">
            <Building2 size={19} />

            <input
              id="auth-business-name"
              type="text"
              name="businessName"
              placeholder="Enter your business name"
              value={formData.businessName}
              onChange={handleChange}
              autoComplete="organization"
              maxLength={150}
              required
            />
          </div>
        </div>
      )}

      {/* PASSWORD */}
      <div className="auth-field">
        <label htmlFor="auth-password">
          Password
        </label>

        <div className="auth-input-wrapper">
          <Lock size={19} />

          <input
            id="auth-password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            minLength={isRegister ? 8 : undefined}
            autoComplete={
              isRegister
                ? "new-password"
                : "current-password"
            }
            required
          />

          <button
            type="button"
            className="auth-password-toggle"
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            onClick={() =>
              setShowPassword((prev) => !prev)
            }
          >
            {showPassword ? (
              <EyeOff size={19} />
            ) : (
              <Eye size={19} />
            )}
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      {/* SUBMIT BUTTON */}
      <button
        type="submit"
        className="auth-submit-btn"
        disabled={loading}
      >
        {loading ? (
          <>
            <LoaderCircle
              size={20}
              className="auth-spinner"
            />
            Please wait...
          </>
        ) : (
          <>
            {isRegister ? "Create Account" : "Sign In"}
            <ArrowRight size={20} />
          </>
        )}
      </button>

      {/* SWITCH LOGIN / REGISTER */}
      <p className="auth-switch">
        {isRegister
          ? "Already have an account?"
          : "Don't have an account?"}

        {" "}

        <Link to={isRegister ? "/login" : "/register"}>
          {isRegister ? "Sign In" : "Register"}
        </Link>
      </p>

    </form>
  );
}

export default AuthForm;