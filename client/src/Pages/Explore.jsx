import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  MapPin,
  ArrowUpRight,
  TrendingUp,
  Globe,
  Building2,
  SlidersHorizontal,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import useAutoRefresh from "../Hooks/useAutoRefresh.js";
import { useAuth } from "../Context/AuthContext.jsx";
import { getAllBusinesses } from "../Services/businessService.js";

import Footer from "../Components/Footer.jsx";

import "../Styles/Explore.css";

// ========================================
// CONFIGURATION
// ========================================

const categories = [
  "All Businesses",
  "Product Based",
  "Service Based",
  "Product and Service Based",
  "Other",
];

const PAGE_SIZE = 9;
const AUTO_REFRESH_INTERVAL = 5000;

const sortOptions = {
  Trending: "trending",
  Latest: "newest",
  "A-Z": "name",
};

// ========================================
// INSTAGRAM ICON
// ========================================

function InstagramIcon({ size = 15 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
      />

      <circle cx="12" cy="12" r="4" />

      <circle
        cx="17.5"
        cy="6.5"
        r="1"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

// ========================================
// SAFE WEBSITE URL
// ========================================

function getSafeUrl(value) {
  if (!value) return "";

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
// BUSINESS LOGO
// ========================================

function StartupLogo({ startup }) {
  const [failedLogo, setFailedLogo] = useState("");

  const logoUrl = getSafeUrl(startup.logo);

  const showLogo =
    logoUrl && failedLogo !== logoUrl;

  return (
    <div className="startup-initials">

      {showLogo ? (
        <img
          src={logoUrl}
          alt={`${startup.businessName} logo`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedLogo(logoUrl)}
        />
      ) : (
        startup.initials || "B"
      )}

    </div>
  );
}

// ========================================
// STARTUP CARD
// ========================================

function ExploreStartupCard({
  startup,
  index,
  currentPage,
}) {
  const websiteUrl = getSafeUrl(startup.website);

  const instagramHandle = (
    startup.instagramHandle || ""
  ).replace(/^@/, "");

  const instagramUrl =
    /^[a-zA-Z0-9._]{1,30}$/.test(instagramHandle)
      ? `https://www.instagram.com/${instagramHandle}/`
      : "";

  return (
    <article className="startup-card">

      {/* CARD TOP */}

      <div className="startup-card-top">

        <StartupLogo startup={startup} />

        <span className="startup-location">
          <MapPin size={13} />
          {startup.city}
        </span>

      </div>

      {/* BUSINESS INFORMATION */}

      <span className="startup-category">
        {startup.businessType}
      </span>

      <h3>{startup.businessName}</h3>

      <p>{startup.shortDescription}</p>

      {/* CARD FOOTER */}

      <div className="startup-card-bottom">

        <div className="startup-socials">

          {websiteUrl && (
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${startup.businessName} website`}
            >
              <Globe size={15} />
            </a>
          )}

          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${startup.businessName} Instagram`}
            >
              <InstagramIcon size={15} />
            </a>
          )}

        </div>

        <Link
          to={`/startup/explore/${startup._id}`}
          className="startup-profile-btn"
        >
          View Profile
          <ArrowUpRight size={15} />
        </Link>

      </div>

      {/* CARD INDEX */}

      <span
        className="startup-index"
        aria-hidden="true"
      >
        {String(
          (currentPage - 1) * PAGE_SIZE + index + 1
        ).padStart(2, "0")}
      </span>

    </article>
  );
}

// ========================================
// MAIN EXPLORE PAGE
// ========================================

function Explore() {
  const {
    loading: authLoading,
    isAuthenticated,
    isBusinessOwner,
  } = useAuth();

  // BUSINESS OWNER VISIBILITY

  const canListBusiness =
    !authLoading &&
    isAuthenticated &&
    isBusinessOwner;

  // FILTER STATES

  const [activeCategory, setActiveCategory] =
    useState("All Businesses");

  const [search, setSearch] = useState("");

  const [sortBy, setSortBy] =
    useState("Trending");

  const [currentPage, setCurrentPage] =
    useState(1);

  // API STATES

  const [businesses, setBusinesses] =
    useState([]);

  const [featuredStartup, setFeaturedStartup] =
    useState(null);

  const [totalBusinesses, setTotalBusinesses] =
    useState(null);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalBusinesses: 0,
    limit: PAGE_SIZE,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // AUTO REFRESH REFERENCES

  const refreshBusinessesRef = useRef(null);
  const refreshFeaturedRef = useRef(null);

  // ========================================
  // FETCH BUSINESSES
  // ========================================

  useEffect(() => {
    let cancelled = false;
    let requestRunning = false;

    setLoading(true);
    setError("");

    const fetchBusinesses = async (silent = false) => {
      if (cancelled || requestRunning) return;

      requestRunning = true;

      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const response = await getAllBusinesses({
          search: search.trim(),

          businessType:
            activeCategory === "All Businesses"
              ? ""
              : activeCategory,

          sort: sortOptions[sortBy] || "trending",

          page: currentPage,
          limit: PAGE_SIZE,
        });

        if (cancelled) return;

        const nextPagination = response.pagination;

        const lastPage = Math.max(
          1,
          nextPagination.totalPages
        );

        if (currentPage > lastPage) {
          setCurrentPage(lastPage);
          return;
        }

        setBusinesses(response.businesses || []);
        setPagination(nextPagination);
        setError("");

      } catch (err) {
        if (cancelled) return;

        if (!silent) {
          setBusinesses([]);

          setError(
            err.message ||
              "Unable to load businesses. Please try again."
          );
        } else {
          console.error(
            "Business auto refresh failed:",
            err.message
          );
        }

      } finally {
        requestRunning = false;

        if (!cancelled && !silent) {
          setLoading(false);
        }
      }
    };

    refreshBusinessesRef.current = () =>
      fetchBusinesses(true);

    const timeoutId = setTimeout(
      () => fetchBusinesses(false),
      search.trim() ? 300 : 0
    );

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      refreshBusinessesRef.current = null;
    };

  }, [
    activeCategory,
    search,
    sortBy,
    currentPage,
    retryCount,
  ]);

  // ========================================
  // FETCH TRENDING SPOTLIGHT
  // ========================================

  useEffect(() => {
    let cancelled = false;
    let requestRunning = false;

    const fetchFeaturedStartup = async (
      silent = false
    ) => {
      if (cancelled || requestRunning) return;

      requestRunning = true;

      try {
        const response = await getAllBusinesses({
          sort: "trending",
          page: 1,
          limit: 1,
        });

        if (cancelled) return;

        setFeaturedStartup(
          response.businesses?.[0] || null
        );

        setTotalBusinesses(
          response.pagination.totalBusinesses
        );

      } catch (err) {
        if (cancelled) return;

        if (!silent) {
          setFeaturedStartup(null);
          setTotalBusinesses(null);
        } else {
          console.error(
            "Spotlight auto refresh failed:",
            err.message
          );
        }

      } finally {
        requestRunning = false;
      }
    };

    refreshFeaturedRef.current = () =>
      fetchFeaturedStartup(true);

    fetchFeaturedStartup();

    return () => {
      cancelled = true;
      refreshFeaturedRef.current = null;
    };

  }, [retryCount]);

  // ========================================
  // AUTOMATIC BACKGROUND REFRESH
  // ========================================

  useAutoRefresh(
    async () => {
      await Promise.all([
        refreshBusinessesRef.current?.(),
        refreshFeaturedRef.current?.(),
      ]);
    },
    AUTO_REFRESH_INTERVAL,
    !loading
  );

  // ========================================
  // PAGINATION
  // ========================================

  const totalPages = pagination.totalPages;

  const visiblePages = [];

  const firstVisiblePage = Math.max(
    1,
    Math.min(
      currentPage - 2,
      Math.max(1, totalPages - 4)
    )
  );

  const lastVisiblePage = Math.min(
    totalPages,
    firstVisiblePage + 4
  );

  for (
    let page = firstVisiblePage;
    page <= lastVisiblePage;
    page++
  ) {
    visiblePages.push(page);
  }

  // ========================================
  // FILTER HANDLERS
  // ========================================

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    if (
      loading ||
      page < 1 ||
      page > totalPages ||
      page === currentPage
    ) {
      return;
    }

    setCurrentPage(page);

    document
      .querySelector(".explore-toolbar")
      ?.scrollIntoView({
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
          ? "instant"
          : "smooth",
        block: "start",
      });
  };

  const clearFilters = () => {
    setSearch("");
    setActiveCategory("All Businesses");
    setSortBy("Trending");
    setCurrentPage(1);
  };

  // ========================================
  // MAIN PAGE UI
  // ========================================

  return (
    <>
      <main className="explore-page" id="top">

        {/* PAGE HEADER */}

        {currentPage === 1 && (
          <section className="explore-header">

            <div className="explore-header-content">

              <span className="explore-eyebrow">
                <span className="explore-dot" />
                INDIA'S STARTUP ECOSYSTEM
              </span>

              <h1>
                Explore <span>Startups.</span>
              </h1>

              <p>
                Discover innovative companies,
                emerging founders and the next
                generation of Indian businesses.
              </p>

            </div>

            {/* HEADER ACTIONS */}

            <div className="explore-header-actions">

              {/* BUSINESS OWNER BUTTON */}

              {canListBusiness && (
                <Link
                  to="/list-your-business"
                  className="explore-business-btn"
                >
                  <Building2
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                  List Your Business

                  <ArrowUpRight
                    size={17}
                    strokeWidth={2}
                    className="explore-business-arrow"
                    aria-hidden="true"
                  />
                </Link>
              )}

              {/* TOTAL COMPANIES */}

              <div className="explore-header-stat">

                <strong>
                  {totalBusinesses === null
                    ? "—"
                    : String(totalBusinesses).padStart(
                        2,
                        "0"
                      )}
                </strong>

                <span>Listed companies</span>

              </div>

            </div>

          </section>
        )}

        {/* FILTERS AND SEARCH */}

        <section className="explore-toolbar">

          <div className="explore-categories">

            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  activeCategory === category
                    ? "category-btn active"
                    : "category-btn"
                }
                aria-pressed={activeCategory === category}
                onClick={() =>
                  handleCategoryChange(category)
                }
              >
                {category}
              </button>
            ))}

          </div>

          <div className="explore-controls">

            <div className="explore-search">

              <Search size={18} />

              <input
                type="text"
                placeholder="Search startups..."
                value={search}
                maxLength={100}
                aria-label="Search startups"
                onChange={(e) =>
                  handleSearchChange(e.target.value)
                }
              />

            </div>

            <div className="explore-sort">

              <SlidersHorizontal size={16} />

              <select
                value={sortBy}
                onChange={(e) =>
                  handleSortChange(e.target.value)
                }
                aria-label="Sort startups"
              >
                <option value="Trending">
                  Trending
                </option>

                <option value="Latest">
                  Latest
                </option>

                <option value="A-Z">
                  A to Z
                </option>
              </select>

            </div>

          </div>

        </section>

        {/* TRENDING SPOTLIGHT */}

        {currentPage === 1 &&
          featuredStartup &&
          activeCategory === "All Businesses" &&
          !search.trim() &&
          !error && (

            <section className="explore-featured">

              <div className="featured-content">

                <span className="featured-label">
                  <Sparkles size={13} />
                  TRENDING SPOTLIGHT
                </span>

                <span className="featured-category">
                  {featuredStartup.businessType}
                </span>

                <h2>
                  {featuredStartup.businessName}
                </h2>

                <p>
                  {featuredStartup.shortDescription}
                </p>

                <Link
                  to={`/startup/explore/${featuredStartup._id}`}
                  className="featured-link"
                >
                  Explore Company
                  <ArrowUpRight size={17} />
                </Link>

              </div>

              <div className="featured-stats">

                <div className="featured-stat-card">

                  <TrendingUp size={20} />

                  <strong>
                    {featuredStartup.views || 0}
                  </strong>

                  <span>Profile views</span>

                </div>

                <div className="featured-stat-card">

                  <Building2 size={20} />

                  <strong>
                    {featuredStartup.createdAt
                      ? new Date(
                          featuredStartup.createdAt
                        ).getFullYear()
                      : "—"}
                  </strong>

                  <span>Listed since</span>

                </div>

                <div className="featured-stat-card">

                  <MapPin size={20} />

                  <strong>
                    {featuredStartup.city}
                  </strong>

                  <span>Location</span>

                </div>

              </div>

              <div
                className="featured-decoration"
                aria-hidden="true"
              >
                B.
              </div>

            </section>
          )}

        {/* STARTUP LISTING */}

        <section
          className="explore-listing"
          aria-busy={loading}
        >

          <div className="explore-listing-heading">

            <div>

              <span className="listing-eyebrow">
                DISCOVER & CONNECT
              </span>

              <h2>
                Top Startups <span>in India.</span>
              </h2>

            </div>

            <span className="startup-count">

              {loading || error
                ? "—"
                : String(
                    pagination.totalBusinesses
                  ).padStart(2, "0")}{" "}

              COMPANIES

            </span>

          </div>

          {/* LOADING STATE */}

          {loading ? (
            <div
              className="explore-empty"
              role="status"
            >
              <Building2 size={30} />

              <h3>Loading businesses...</h3>

              <p>
                Discovering businesses from our directory.
              </p>

            </div>

          ) : error ? (

            /* ERROR STATE */

            <div
              className="explore-empty"
              role="alert"
            >
              <Building2 size={30} />

              <h3>Unable to load businesses</h3>

              <p>{error}</p>

              <button
                type="button"
                onClick={() =>
                  setRetryCount(
                    (previous) => previous + 1
                  )
                }
              >
                Try Again
              </button>

            </div>

          ) : businesses.length > 0 ? (

            /* BUSINESS CARDS */

            <div className="startup-grid">

              {businesses.map((startup, index) => (
                <ExploreStartupCard
                  key={startup._id}
                  startup={startup}
                  index={index}
                  currentPage={currentPage}
                />
              ))}

            </div>

          ) : (

            /* EMPTY STATE */

            <div className="explore-empty">

              <Search size={30} />

              <h3>No startups found</h3>

              <p>
                Try another search term or select
                a different business type.
              </p>

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            </div>
          )}

          {/* PAGINATION */}

          {!loading &&
            !error &&
            totalPages > 1 && (

              <nav
                className="explore-pagination"
                aria-label="Startup pages"
              >

                <button
                  type="button"
                  className="pagination-arrow"
                  onClick={() =>
                    handlePageChange(currentPage - 1)
                  }
                  disabled={!pagination.hasPreviousPage}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                </button>

                {visiblePages.map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={
                      currentPage === page
                        ? "pagination-number active"
                        : "pagination-number"
                    }
                    onClick={() =>
                      handlePageChange(page)
                    }
                    aria-label={`Page ${page}`}
                    aria-current={
                      currentPage === page
                        ? "page"
                        : undefined
                    }
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  className="pagination-arrow"
                  onClick={() =>
                    handlePageChange(currentPage + 1)
                  }
                  disabled={!pagination.hasNextPage}
                  aria-label="Next page"
                >
                  <ChevronRight size={17} />
                </button>

              </nav>
            )}

        </section>

        {/* BOTTOM CTA - BUSINESS OWNERS ONLY */}

        {canListBusiness && (

          <section className="explore-cta">

            <div>

              <span>
                ARE YOU BUILDING SOMETHING?
              </span>

              <h2>
                Your startup deserves to be discovered.
              </h2>

            </div>

            <Link
              to="/list-your-business"
              className="explore-cta-btn"
            >
              List Your Business

              <ArrowUpRight size={18} />
            </Link>

          </section>
        )}

      </main>

      <Footer />
    </>
  );
}

export default Explore;