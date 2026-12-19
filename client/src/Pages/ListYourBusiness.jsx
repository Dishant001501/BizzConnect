import { useEffect, useState, useRef } from "react";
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

import useAutoRefresh from "../Hooks/useAutoRefresh.js";

import { useAuth } from "../Context/AuthContext.jsx";

import BusinessDetails from "../Components/Business/BusinessDetails.jsx";
import BusinessLogo from "../Components/Business/BusinessLogo.jsx";
import BusinessSocialLinks from "../Components/Business/BusinessSocialLinks.jsx";
import VerificationContact from "../Components/Business/VerificationContact.jsx";
import BusinessListingStatus from "../Components/Business/BusinessListingStatus.jsx";

import {
  createBusiness,
  getMyBusiness,
} from "../Services/businessService.js";

import "../Styles/ListYourBusiness.css";

// ========================================
// CONFIGURATION
// ========================================

const AUTO_REFRESH_INTERVAL = 5000;

const initialFormData = {
  city: "",
  shortDescription: "",
  logo: "",
  website: "",
  instagramHandle: "",
  phone: "",
};

// ========================================
// MAIN COMPONENT
// ========================================

function ListYourBusiness() {

  const {
    user,
    token,
    loading: authLoading,
    isAuthenticated,
    isBusinessOwner,
  } = useAuth();

  // ========================================
  // FORM STATES
  // ========================================

  const [formData, setFormData] =
    useState(initialFormData);

  // ========================================
  // BUSINESS STATES
  // ========================================

  const [checkingBusiness, setCheckingBusiness] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [existingBusiness, setExistingBusiness] =
    useState(null);

  // ========================================
  // ERROR STATES
  // ========================================

  const [checkError, setCheckError] =
    useState("");

  const [error, setError] =
    useState("");

  const [retryCount, setRetryCount] =
    useState(0);

  // ========================================
  // AUTO REFRESH REFERENCES
  // ========================================

  const refreshBusinessRef = useRef(null);

  const submittingRef = useRef(false);

  const requestVersionRef = useRef(0);

  // ========================================
  // CHECK EXISTING BUSINESS
  // ========================================

  useEffect(() => {

    // Wait until authentication is initialized.

    if (authLoading) return;

    // Prevent unauthorized API requests.

    if (
      !isAuthenticated ||
      !isBusinessOwner ||
      !token
    ) {

      setCheckingBusiness(false);

      setExistingBusiness(null);

      setCheckError("");

      return;

    }

    let cancelled = false;

    let requestRunning = false;

    setCheckingBusiness(true);

    setCheckError("");

    setExistingBusiness(null);

    // ======================================
    // FETCH CURRENT BUSINESS STATUS
    // ======================================

    const checkBusiness = async (
      silent = false
    ) => {

      // Prevent duplicate requests and requests
      // while a new business is being submitted.

      if (
        cancelled ||
        requestRunning ||
        submittingRef.current
      ) {
        return;
      }

      requestRunning = true;

      const requestVersion =
        requestVersionRef.current;

      // Show loading only during initial fetch.

      if (!silent) {

        setCheckingBusiness(true);

        setCheckError("");

      }

      try {

        const response = await getMyBusiness(token);

        // Ignore outdated responses.

        if (
          cancelled ||
          submittingRef.current ||
          requestVersion !== requestVersionRef.current
        ) {
          return;
        }

        if (!response?.business) {

          throw new Error(
            "Invalid business response."
          );

        }

        // Automatically update approval status.

        setExistingBusiness(response.business);

        setCheckError("");

      } catch (err) {

        if (
          cancelled ||
          submittingRef.current ||
          requestVersion !== requestVersionRef.current
        ) {
          return;
        }

        // ==================================
        // NO EXISTING BUSINESS
        // ==================================

        if (err.status === 404) {

          setExistingBusiness(null);

          setCheckError("");

          return;

        }

        // Preserve current status during
        // temporary background request failures.

        if (!silent) {

          setCheckError(

            err.message ||
            "Unable to check your business."

          );

        } else {

          console.error(

            "Business status auto refresh failed:",

            err.message

          );

        }

      } finally {

        requestRunning = false;

        if (!cancelled && !silent) {

          setCheckingBusiness(false);

        }

      }

    };

    // Register background refresh function.

    refreshBusinessRef.current = () =>
      checkBusiness(true);

    // Initial business status request.

    checkBusiness();

    // Cleanup outdated requests.

    return () => {

      cancelled = true;

      requestVersionRef.current += 1;

      refreshBusinessRef.current = null;

    };

  }, [
    authLoading,
    isAuthenticated,
    isBusinessOwner,
    token,
    retryCount,
  ]);

  // ========================================
  // AUTOMATIC BUSINESS STATUS SYNCHRONIZATION
  // ========================================

  useAutoRefresh(

    async () => {

      await refreshBusinessRef.current?.();

    },

    AUTO_REFRESH_INTERVAL,

    !authLoading &&
      isAuthenticated &&
      isBusinessOwner &&
      Boolean(token) &&
      !checkingBusiness &&
      !submitting

  );

  // ========================================
  // HANDLE MANUAL STATUS REFRESH
  // ========================================

  const handleStatusRefresh = async () => {

    await refreshBusinessRef.current?.();

  };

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

    // Prevent invalid or duplicate submissions.

    if (

      submitting ||

      submittingRef.current ||

      authLoading ||

      checkingBusiness ||

      checkError ||

      existingBusiness ||

      !isAuthenticated ||

      !isBusinessOwner ||

      !token

    ) {

      return;

    }

    setError("");

    // Validate form.

    const validationError = validateForm();

    if (validationError) {

      setError(validationError);

      return;

    }

    // Prepare business data.

    const businessData = {

      city: formData.city.trim(),

      shortDescription:
        formData.shortDescription.trim(),

      logo: formData.logo.trim(),

      website: formData.website.trim(),

      instagramHandle:
        formData.instagramHandle.trim(),

      phone: formData.phone.trim(),

    };

    // Invalidate any older background request.

    submittingRef.current = true;

    const submissionVersion =
      ++requestVersionRef.current;

    try {

      setSubmitting(true);

      // Submit business to backend.

      const response = await createBusiness(
        businessData,
        token
      );

      // Ignore responses from an outdated session.

      if (
        submissionVersion !== requestVersionRef.current
      ) {
        return;
      }

      if (!response?.business) {

        throw new Error(
          "Unable to confirm business submission."
        );

      }

      // Immediately display current approval status.

      setExistingBusiness(response.business);

      setCheckError("");

      setError("");

      // Reset form after successful submission.

      setFormData(initialFormData);

      // Scroll to approval status card.

      window.scrollTo({

        top: 0,

        behavior: "smooth",

      });

    } catch (err) {

      if (
        submissionVersion !== requestVersionRef.current
      ) {
        return;
      }

      setError(

        err.message ||
        "Unable to list your business."

      );

      // Business may already exist in database.

      if (err.status === 409) {

        setRetryCount(
          (previous) => previous + 1
        );

      }

    } finally {

      submittingRef.current = false;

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

          <h2>

            Loading your business details...

          </h2>

          <p>

            Please wait while we check your account.

          </p>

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

          <h2>

            Sign in to continue

          </h2>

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

          <h2>

            Business Owner account required

          </h2>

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

          <h2>

            Unable to load your business

          </h2>

          <p>{checkError}</p>

          <button

            type="button"

            className="business-primary-button"

            onClick={() =>

              setRetryCount(
                (previous) => previous + 1
              )

            }

          >

            Try Again

          </button>

        </div>

      </main>

    );

  }

  // ========================================
  // DYNAMIC BUSINESS APPROVAL STATUS
  // ========================================

  if (existingBusiness) {

    return (

      <BusinessListingStatus

        business={existingBusiness}

        onRefresh={handleStatusRefresh}

      />

    );

  }

  // ========================================
  // MAIN BUSINESS LISTING PAGE
  // ========================================

  return (

    <main className="list-business-page">

      <div className="list-business-container">

        {/* BACK NAVIGATION */}

        <Link

          to="/"

          className="business-back-link"

        >

          <ArrowLeft size={18} />

          Back to Home

        </Link>

        {/* PAGE HEADING */}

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

            {/* BUSINESS DETAILS */}

            <BusinessDetails

              user={user}

              formData={formData}

              handleChange={handleChange}

            />

            {/* BUSINESS LOGO */}

            <BusinessLogo

              user={user}

              formData={formData}

              handleChange={handleChange}

            />

            {/* SOCIAL LINKS */}

            <BusinessSocialLinks

              formData={formData}

              handleChange={handleChange}

            />

            {/* VERIFICATION CONTACT */}

            <VerificationContact

              user={user}

              formData={formData}

              handleChange={handleChange}

            />

            {/* API AND VALIDATION ERRORS */}

            {error && (

              <div

                className="business-error-alert"

                role="alert"

              >

                <AlertCircle size={21} />

                <span>{error}</span>

              </div>

            )}

            {/* SUBMIT SECTION */}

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

                    Submitting Your Business...

                  </>

                ) : (

                  <>

                    Submit for Approval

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

                <h3>

                  Privacy comes first.

                </h3>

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