import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Globe,
  Building2,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { FaInstagram } from "react-icons/fa";

import { getBusinessById } from "../Services/businessService.js";

// Temporary support for existing Top Startups page
import { topStartups } from "../data/TopStartupsData.js";

import Footer from "../Components/Footer.jsx";
import "../Styles/StartupProfile.css";

// ========================================
// SAFE URL VALIDATION
// ========================================

function getSafeUrl(value) {
  if (!value || value === "#") return "";

  try {
    const url = new URL(value);

    if (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    ) {
      return url.href;
    }

    return "";
  } catch {
    return "";
  }
}

// ========================================
// INSTAGRAM URL
// ========================================

function getInstagramUrl(value) {
  if (!value || value === "#") return "";

  const handle = value.trim().replace(/^@/, "");

  if (/^[a-zA-Z0-9._]{1,30}$/.test(handle)) {
    return `https://www.instagram.com/${handle}/`;
  }

  const safeUrl = getSafeUrl(value);

  if (safeUrl) {
    const hostname = new URL(safeUrl).hostname;

    if (
      hostname === "instagram.com" ||
      hostname === "www.instagram.com"
    ) {
      return safeUrl;
    }
  }

  return "";
}

// ========================================
// FORMAT LISTING DATE
// ========================================

function formatDate(value) {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not provided";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

// ========================================
// TEMPORARY STATIC DATA COMPATIBILITY
// ========================================

function formatLegacyStartup(item) {
  return {
    _id: String(item.id),
    businessName: item.name,
    businessType: item.category,
    city: item.location,
    shortDescription: item.description,
    initials: item.initials,
    website: item.website || "",
    instagramHandle: item.instagram || "",
    logo: "",
    year: item.year,
    growth: item.growth,
    legacy: true,
  };
}

// ========================================
// PREVENT DUPLICATE IN-FLIGHT REQUESTS
// ========================================

const pendingProfileRequests = new Map();

function fetchBusinessProfile(id) {
  if (!pendingProfileRequests.has(id)) {
    const request = getBusinessById(id).finally(() => {
      pendingProfileRequests.delete(id);
    });

    pendingProfileRequests.set(id, request);
  }

  return pendingProfileRequests.get(id);
}

// ========================================
// BUSINESS LOGO COMPONENT
// ========================================

function BusinessLogo({ startup, className }) {
  const [failedLogo, setFailedLogo] = useState("");

  const logoUrl = getSafeUrl(startup.logo);

  const showLogo =
    logoUrl && failedLogo !== logoUrl;

  return (
    <div
      className={className}
      style={{ overflow: "hidden" }}
    >
      {showLogo ? (
        <img
          src={logoUrl}
          alt={`${startup.businessName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setFailedLogo(logoUrl)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            borderRadius: "inherit",
            background: "#ffffff",
          }}
        />
      ) : (
        startup.initials || "B"
      )}
    </div>
  );
}

// ========================================
// SIMILAR BUSINESS CARD
// ========================================

function SimilarBusinessCard({ startup, source }) {
  const profileSource = startup.legacy
    ? "top-startups"
    : source === "top-startups"
      ? "top-startups"
      : "explore";

  return (
    <article className="profile-similar-card">

      <div className="similar-card-top">

        <BusinessLogo
          startup={startup}
          className="similar-card-logo"
        />

        <span className="similar-card-location">
          <MapPin size={11} />
          {startup.city}
        </span>

      </div>

      <span className="similar-card-category">
        {startup.businessType}
      </span>

      <h3>{startup.businessName}</h3>

      <p>{startup.shortDescription}</p>

      <div className="similar-card-bottom">

        <span className="similar-card-icon">
          <Globe size={15} />
        </span>

        <Link
          to={`/startup/${profileSource}/${startup._id}`}
          className="similar-profile-btn"
        >
          View Profile
          <ArrowUpRight size={14} />
        </Link>

      </div>

    </article>
  );
}

// ========================================
// MAIN STARTUP PROFILE PAGE
// ========================================

function StartupProfile() {
  const { source, id } = useParams();

  const [profileState, setProfileState] = useState({
    id: null,
    loading: true,
    startup: null,
    similarStartups: [],
    error: "",
    notFound: false,
  });

  const [retryCount, setRetryCount] = useState(0);

  // Identify MongoDB ObjectId
  const isDatabaseId = /^[a-fA-F0-9]{24}$/.test(
    id || ""
  );

  // ========================================
  // BACK NAVIGATION
  // ========================================

  const backLink =
    source === "top-startups"
      ? "/top-startups"
      : "/explore";

  const directoryName =
    source === "top-startups"
      ? "Top Startups"
      : "Explore";

  // ========================================
  // FETCH BUSINESS PROFILE
  // ========================================

  useEffect(() => {
    let cancelled = false;

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });

    setProfileState({
      id,
      loading: true,
      startup: null,
      similarStartups: [],
      error: "",
      notFound: false,
    });

    const fetchProfile = async () => {

      // Temporary support for old Top Startups cards
      if (!isDatabaseId) {
        const legacyStartup =
          source === "top-startups"
            ? topStartups.find(
                (item) =>
                  String(item.id) === String(id)
              )
            : null;

        if (!legacyStartup) {
          setProfileState({
            id,
            loading: false,
            startup: null,
            similarStartups: [],
            error: "",
            notFound: true,
          });

          return;
        }

        const legacySimilar = topStartups
          .filter(
            (item) =>
              String(item.id) !== String(id)
          )
          .sort((a, b) => {
            const aMatch =
              a.category === legacyStartup.category ? 1 : 0;

            const bMatch =
              b.category === legacyStartup.category ? 1 : 0;

            return bMatch - aMatch;
          })
          .slice(0, 3)
          .map(formatLegacyStartup);

        setProfileState({
          id,
          loading: false,
          startup: formatLegacyStartup(legacyStartup),
          similarStartups: legacySimilar,
          error: "",
          notFound: false,
        });

        return;
      }

      // Fetch real business from MongoDB
      try {
        const response = await fetchBusinessProfile(id);

        if (cancelled) return;

        setProfileState({
          id,
          loading: false,
          startup: response.business,
          similarStartups: response.similarBusinesses || [],
          error: "",
          notFound: !response.business,
        });

      } catch (err) {
        if (cancelled) return;

        setProfileState({
          id,
          loading: false,
          startup: null,
          similarStartups: [],
          error: err.status === 404
            ? ""
            : err.message || "Unable to load business profile.",
          notFound: err.status === 404,
        });
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };

  }, [id, source, isDatabaseId, retryCount]);

  const {
    startup,
    similarStartups,
    error,
    notFound,
  } = profileState;

  const loading =
    profileState.loading || profileState.id !== id;

  // ========================================
  // WEBSITE AND INSTAGRAM
  // ========================================

  const websiteUrl = getSafeUrl(startup?.website);

  const instagramUrl = getInstagramUrl(
    startup?.instagramHandle
  );

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <>
        <main className="profile-not-found">

          <LoaderCircle
            size={38}
            className="business-spinner"
          />

          <h2>Loading Business Profile...</h2>

          <p>
            Fetching business information.
          </p>

        </main>

        <Footer />
      </>
    );
  }

  // ========================================
  // API ERROR STATE
  // ========================================

  if (error) {
    return (
      <>
        <main className="profile-not-found">

          <AlertCircle size={38} />

          <h2>Unable to Load Profile</h2>

          <p role="alert">{error}</p>

          <button
            type="button"
            className="profile-back-btn"
            onClick={() =>
              setRetryCount((previous) => previous + 1)
            }
          >
            Try Again
          </button>

          <Link
            to={backLink}
            className="profile-back-link"
          >
            <ArrowLeft size={16} />
            Back to Directory
          </Link>

        </main>

        <Footer />
      </>
    );
  }

  // ========================================
  // BUSINESS NOT FOUND
  // ========================================

  if (notFound || !startup) {
    return (
      <>
        <main className="profile-not-found">

          <Building2 size={38} />

          <h2>Startup Not Found</h2>

          <p>
            This business profile may have been
            removed or is unavailable.
          </p>

          <Link
            to={backLink}
            className="profile-back-btn"
          >
            <ArrowLeft size={16} />
            Back to Directory
          </Link>

        </main>

        <Footer />
      </>
    );
  }

  // ========================================
  // MAIN PROFILE
  // ========================================

  return (
    <>
      <main className="startup-profile-page">

        {/* BACK LINK */}

        <Link
          to={backLink}
          className="profile-back-link"
        >
          <ArrowLeft size={14} />
          Back to {directoryName}
        </Link>

        {/* STARTUP HEADER */}

        <section className="profile-header-card">

          <div className="profile-brand">

            <BusinessLogo
              startup={startup}
              className="profile-logo"
            />

            <div className="profile-title">

              <span className="profile-section-label">
                {startup.businessType || "BUSINESS PROFILE"}
              </span>

              <h1>{startup.businessName}</h1>

              <p>{startup.shortDescription}</p>

              <span className="profile-location">
                <MapPin size={14} />
                {startup.city}
              </span>

            </div>

          </div>

          {websiteUrl ? (

            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="profile-website-btn"
            >
              Visit Website
              <ArrowUpRight size={16} />
            </a>

          ) : (

            <span className="profile-website-unavailable">
              Website unavailable
            </span>

          )}

        </section>

        {/* STARTUP OVERVIEW */}

        <section className="profile-information-card">

          <div className="profile-business-info">

            <span className="profile-section-label">
              ABOUT THE BUSINESS
            </span>

            <h2>{startup.businessName}</h2>

            <p className="profile-description">
              {startup.shortDescription}
            </p>

            {/* BUSINESS NAME */}

            <div className="profile-detail-row">
              <span>Business Name</span>

              <strong>
                {startup.businessName}
              </strong>
            </div>

            {/* BUSINESS TYPE */}

            <div className="profile-detail-row">
              <span>
                {startup.legacy
                  ? "Industry / Category"
                  : "Business Type"}
              </span>

              <strong>
                {startup.businessType || "Not provided"}
              </strong>
            </div>

            {/* LOCATION */}

            <div className="profile-detail-row">
              <span>City</span>

              <strong>
                {startup.city || "Not provided"}
              </strong>
            </div>

            {/* LISTING DATE / LEGACY FOUNDED YEAR */}

            <div className="profile-detail-row">

              <span>
                {startup.legacy
                  ? "Founded"
                  : "Listed On"}
              </span>

              <strong>
                {startup.legacy
                  ? startup.year || "Not provided"
                  : formatDate(startup.createdAt)}
              </strong>

            </div>

            {/* PROFILE VIEWS */}

            <div className="profile-detail-row">

              <span>
                {startup.legacy
                  ? "Growth Index"
                  : "Profile Views"}
              </span>

              <strong>
                {startup.legacy
                  ? startup.growth != null
                    ? `${startup.growth}%`
                    : "Not provided"
                  : Number(
                      startup.views || 0
                    ).toLocaleString("en-IN")}
              </strong>

            </div>

            {/* WEBSITE */}

            <div className="profile-detail-row">

              <span>Website</span>

              {websiteUrl ? (

                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ overflowWrap: "anywhere" }}
                >
                  {new URL(websiteUrl).hostname}
                </a>

              ) : (

                <strong className="profile-muted">
                  Not provided
                </strong>

              )}

            </div>

            {/* INSTAGRAM */}

            <div className="profile-detail-row">

              <span>Instagram</span>

              {instagramUrl ? (

                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaInstagram size={15} />
                  View Instagram
                </a>

              ) : (

                <strong className="profile-muted">
                  Not provided
                </strong>

              )}

            </div>

          </div>

          {/* PUBLIC CONTACT INFORMATION */}

          <div className="profile-contact-section">

            <span className="profile-section-label">
              BUSINESS CONTACT
            </span>

            <div className="profile-contact-card">

              <div className="profile-contact-avatar">
                <Building2 size={20} />
              </div>

              <div className="profile-contact-details">

                <strong>
                  {startup.businessName}
                </strong>

                {websiteUrl ? (

                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Globe size={13} />
                    Official Website
                  </a>

                ) : instagramUrl ? (

                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaInstagram size={13} />
                    Connect on Instagram
                  </a>

                ) : (

                  <span className="profile-muted">
                    Public contact links unavailable
                  </span>

                )}

              </div>

            </div>

            {/* CONTACT PRIVACY */}

            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                marginTop: "18px",
              }}
            >

              <ShieldCheck
                size={19}
                style={{
                  flexShrink: 0,
                  color: "#67962e",
                }}
              />

              <p className="profile-muted">
                Private owner contact information
                is not displayed publicly.
              </p>

            </div>

          </div>

        </section>

        {/* SOCIAL AND WEBSITE LINKS */}

        <section className="profile-links-section">

          <span className="profile-section-label">
            CONNECT WITH{" "}
            {startup.businessName.toUpperCase()}
          </span>

          <div className="profile-links">

            {websiteUrl && (

              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="profile-social-link"
              >
                <Globe size={17} />
                Website
                <ArrowUpRight size={14} />
              </a>

            )}

            {instagramUrl && (

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="profile-social-link"
              >
                <FaInstagram size={18} />
                Instagram
                <ArrowUpRight size={14} />
              </a>

            )}

            {!websiteUrl && !instagramUrl && (

              <p className="profile-muted">
                No external links are currently available.
              </p>

            )}

          </div>

        </section>

        {/* SIMILAR STARTUPS */}

        <section className="profile-similar-section">

          <div className="profile-similar-heading">

            <div>

              <span className="profile-section-label">
                DISCOVER MORE
              </span>

              <h2>Similar Startups</h2>

            </div>

            <Link
              to={backLink}
              className="profile-explore-link"
            >
              Explore all
              <ArrowUpRight size={15} />
            </Link>

          </div>

          {similarStartups.length > 0 ? (

            <div className="profile-similar-grid">

              {similarStartups.map((item) => (

                <SimilarBusinessCard
                  key={item._id}
                  startup={item}
                  source={source}
                />

              ))}

            </div>

          ) : (

            <p
              className="profile-muted"
              style={{ padding: "25px 0" }}
            >
              No similar businesses are currently available.
            </p>

          )}

        </section>

      </main>

      <Footer />

    </>
  );
}

export default StartupProfile;