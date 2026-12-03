import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Rocket,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../Context/AuthContext.jsx";

import BusinessDetails from "../Components/Business/BusinessDetails.jsx";
import BusinessLogo from "../Components/Business/BusinessLogo.jsx";
import BusinessSocialLinks from "../Components/Business/BusinessSocialLinks.jsx";
import VerificationContact from "../Components/Business/VerificationContact.jsx";
import {
  createBusiness,
  getMyBusiness,
} from "../Services/businessService.js";

import "../Styles/ListYourBusiness.css";

const initialFormData = {
  city: "",
  shortDescription: "",
  logo: "",
  website: "",
  instagramHandle: "",
  phone: "",
};

function ListYourBusiness() {
  const {
    user,
    token,
    loading: authLoading,
    isAuthenticated,
    isBusinessOwner,
  } = useAuth();

  const [formData, setFormData] = useState(initialFormData);

  const [checkingBusiness, setCheckingBusiness] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [existingBusiness, setExistingBusiness] = useState(null);
  const [createdBusiness, setCreatedBusiness] = useState(null);

  const [checkError, setCheckError] = useState("");
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // ========================================
  // CHECK EXISTING BUSINESS
  // ========================================

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !isBusinessOwner || !token) {
      setCheckingBusiness(false);
      return;
    }

    let cancelled = false;

    const checkBusiness = async () => {
      setCheckingBusiness(true);
      setCheckError("");
      setExistingBusiness(null);

      try {
        const response = await getMyBusiness(token);

        if (!cancelled) {
          setExistingBusiness(response.business);
        }
      } catch (err) {
        if (cancelled) return;

        // 404 means the owner has no business listing.
        if (err.status === 404) {
          setExistingBusiness(null);
        } else {
          setCheckError(
            err.message || "Unable to check your business."
          );
        }
      } finally {
        if (!cancelled) {
          setCheckingBusiness(false);
        }
      }
    };

    checkBusiness();

    return () => {
      cancelled = true;
    };
  }, [
    authLoading,
    isAuthenticated,
    isBusinessOwner,
    token,
    retryCount,
  ]);

  // ========================================
  // HANDLE FORM INPUTS
  // ========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
  };

  // ========================================
  // URL VALIDATION
  // ========================================

  const isValidUrl = (value) => {
    if (!value.trim()) return true;

    try {
      const url = new URL(value.trim());

      return (
        ["http:", "https:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  };

  // ========================================
  // FORM VALIDATION
  // ========================================

  const validateForm = () => {
    if (!user?.businessName || !user?.businessType) {
      return "Your business registration details are incomplete.";
    }

    if (!formData.city.trim()) {
      return "Please enter your business city.";
    }

    if (formData.city.trim().length > 100) {
      return "City must not exceed 100 characters.";
    }

    if (!formData.shortDescription.trim()) {
      return "Please enter a short business description.";
    }

    if (formData.shortDescription.trim().length > 80) {
      return "Description must not exceed 80 characters.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone.trim())) {
      return "Please enter a valid 10-digit Indian mobile number.";
    }

    if (!isValidUrl(formData.website)) {
      return "Please enter a valid business website URL.";
    }

    if (!isValidUrl(formData.logo)) {
      return "Please enter a valid logo URL.";
    }

    if (
      formData.instagramHandle.trim() &&
      !/^@?[a-zA-Z0-9._]{1,30}$/.test(
        formData.instagramHandle.trim()
      )
    ) {
      return "Please enter a valid Instagram username.";
    }

    return "";
  };

  // ========================================
  // SUBMIT BUSINESS LISTING
  // ========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      submitting ||
      checkingBusiness ||
      checkError ||
      existingBusiness ||
      createdBusiness ||
      !isAuthenticated ||
      !isBusinessOwner ||
      !token
    ) {
      return;
    }

    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const businessData = {
      city: formData.city.trim(),
      shortDescription: formData.shortDescription.trim(),
      logo: formData.logo.trim(),
      website: formData.website.trim(),
      instagramHandle: formData.instagramHandle.trim(),
      phone: formData.phone.trim(),
    };

    try {
      setSubmitting(true);

      const response = await createBusiness(
        businessData,
        token
      );

      setCreatedBusiness(response.business);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

    } catch (err) {
      setError(
        err.message || "Unable to list your business."
      );

      if (err.status === 409) {
        setRetryCount((previous) => previous + 1);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (authLoading || checkingBusiness) {
    return (
      <main className="list-business-page">
        <div className="business-state-card">

          <LoaderCircle
            size={42}
            className="business-spinner"
          />

          <h2>Loading your business details...</h2>

          <p>Please wait while we check your account.</p>

        </div>
      </main>
    );
  }

  // ========================================
  // NOT AUTHENTICATED
  // ========================================

  if (!isAuthenticated) {
    return (
      <main className="list-business-page">
        <div className="business-state-card">

          <div className="business-state-icon">
            <ShieldCheck size={36} />
          </div>

          <h2>Sign in to continue</h2>

          <p>
            You need a Business Owner account to list
            your business.
          </p>

          <Link
            to="/login"
            className="business-primary-button"
          >
            Sign In
            <ArrowUpRight size={19} />
          </Link>

          <Link
            to="/register"
            className="business-secondary-link"
          >
            Create an account
          </Link>

        </div>
      </main>
    );
  }

  // ========================================
  // NORMAL USER RESTRICTION
  // ========================================

  if (!isBusinessOwner) {
    return (
      <main className="list-business-page">
        <div className="business-state-card">

          <div className="business-state-icon">
            <AlertCircle size={36} />
          </div>

          <h2>Business Owner account required</h2>

          <p>
            Only registered Business Owners can create
            a business listing.
          </p>

          <Link
            to="/explore"
            className="business-primary-button"
          >
            Explore Businesses
            <ArrowUpRight size={19} />
          </Link>

        </div>
      </main>
    );
  }

  // ========================================
  // EXISTING BUSINESS CHECK ERROR
  // ========================================

  if (checkError) {
    return (
      <main className="list-business-page">
        <div className="business-state-card">

          <div className="business-state-icon">
            <AlertCircle size={36} />
          </div>

          <h2>Unable to load your business</h2>

          <p>{checkError}</p>

          <button
            type="button"
            className="business-primary-button"
            onClick={() =>
              setRetryCount((previous) => previous + 1)
            }
          >
            Try Again
          </button>

        </div>
      </main>
    );
  }

  // ========================================
  // SUCCESS STATE
  // ========================================

  if (createdBusiness) {
    return (
      <main className="list-business-page">
        <div className="business-state-card">

          <div className="business-success-icon">
            <CheckCircle2 size={48} />
          </div>

          <span className="business-success-label">
            LISTING SUCCESSFUL
          </span>

          <h2>Your business is now listed!</h2>

          <p>
            {createdBusiness.businessName} has been
            successfully added to our business directory.
          </p>

          <div className="business-created-preview">

            <div className="business-created-initials">
              {createdBusiness.initials || "B"}
            </div>

            <div>
              <h3>{createdBusiness.businessName}</h3>

              <p>
                {createdBusiness.businessType} ·{" "}
                {createdBusiness.city}
              </p>
            </div>

          </div>

          <Link
            to="/explore"
            className="business-primary-button"
          >
            Explore Businesses
            <ArrowUpRight size={19} />
          </Link>

        </div>
      </main>
    );
  }

  // ========================================
  // ALREADY LISTED BUSINESS
  // ========================================

  if (existingBusiness) {
    return (
      <main className="list-business-page">
        <div className="business-state-card">

          <div className="business-state-icon">
            <Building2 size={36} />
          </div>

          <h2>Your business is already listed</h2>

          <p>
            Each Business Owner can have only one
            active business listing.
          </p>

          <div className="business-created-preview">

            <div className="business-created-initials">
              {existingBusiness.initials || "B"}
            </div>

            <div>
              <h3>{existingBusiness.businessName}</h3>

              <p>
                {existingBusiness.businessType} ·{" "}
                {existingBusiness.city}
              </p>
            </div>

          </div>

          <Link
            to="/explore"
            className="business-primary-button"
          >
            Explore Businesses
            <ArrowUpRight size={19} />
          </Link>

        </div>
      </main>
    );
  }

  // ========================================
  // MAIN BUSINESS LISTING PAGE
  // ========================================

  return (
    <main className="list-business-page">

      <div className="list-business-container">

        {/* Back Navigation */}

        <Link to="/" className="business-back-link">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        {/* Page Heading */}

        <div className="list-business-header">

          <div className="business-eyebrow">
            <span className="business-eyebrow-dot"></span>
            JOIN THE STARTUP ECOSYSTEM
          </div>

          <h1>
            Put your business
            <br />
            <span>on the map.</span>
          </h1>

          <p>
            Introduce your business to a growing
            community of entrepreneurs, innovators
            and opportunities across India.
          </p>

        </div>

        <div className="business-listing-layout">

          {/* MAIN FORM */}

          <form
            className="business-listing-form"
            onSubmit={handleSubmit}
            aria-busy={submitting}
          >

            <BusinessDetails
              user={user}
              formData={formData}
              handleChange={handleChange}
            />

            <BusinessLogo
              user={user}
              formData={formData}
              handleChange={handleChange}
            />

            <BusinessSocialLinks
              formData={formData}
              handleChange={handleChange}
            />

            <VerificationContact
              user={user}
              formData={formData}
              handleChange={handleChange}
            />

            {/* API and Validation Errors */}

            {error && (
              <div
                className="business-error-alert"
                role="alert"
              >
                <AlertCircle size={21} />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Section */}

            <div className="business-submit-section">

              <div className="business-submit-info">
                <ShieldCheck size={20} />

                <p>
                  Your private contact information
                  will not be displayed publicly.
                </p>
              </div>

              <button
                type="submit"
                className="business-submit-button"
                disabled={submitting}
              >

                {submitting ? (
                  <>
                    <LoaderCircle
                      size={21}
                      className="business-spinner"
                    />
                    Listing Your Business...
                  </>
                ) : (
                  <>
                    List My Business
                    <ArrowUpRight size={22} />
                  </>
                )}

              </button>

            </div>

          </form>

          {/* RIGHT SIDE INFORMATION */}

          <aside className="business-listing-sidebar">

            <div className="business-sidebar-card">

              <div className="business-sidebar-icon">
                <Rocket size={30} />
              </div>

              <span className="business-sidebar-eyebrow">
                BUILT FOR ENTREPRENEURS
              </span>

              <h2>
                Great ideas deserve
                <span> to be discovered.</span>
              </h2>

              <p>
                Become part of India's growing
                business and startup ecosystem.
              </p>

              <div className="business-benefits">

                <div className="business-benefit">
                  <CheckCircle2 size={21} />
                  <span>
                    Increase your business visibility
                  </span>
                </div>

                <div className="business-benefit">
                  <CheckCircle2 size={21} />
                  <span>
                    Reach potential customers
                  </span>
                </div>

                <div className="business-benefit">
                  <CheckCircle2 size={21} />
                  <span>
                    Connect with other businesses
                  </span>
                </div>

                <div className="business-benefit">
                  <CheckCircle2 size={21} />
                  <span>
                    Showcase your brand online
                  </span>
                </div>

              </div>

              <div className="business-sidebar-bottom">
                <Building2 size={19} />
                One account. One business.
              </div>

            </div>

            <div className="business-sidebar-note">

              <ShieldCheck size={24} />

              <div>
                <h3>Privacy comes first.</h3>

                <p>
                  Your contact information remains
                  private and is not displayed on
                  your public business profile.
                </p>
              </div>

            </div>

          </aside>

        </div>

      </div>

    </main>
  );
}

export default ListYourBusiness;