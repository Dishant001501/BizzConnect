import { useEffect, useState } from "react";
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

import { useAuth } from "../Context/AuthContext.jsx";

import { getAllBusinesses } from "../Services/businessService.js";

import Footer from "../Components/Footer.jsx";

import "../Styles/Explore.css";

// ========================================
// BUSINESS TYPES
// ========================================

const categories = [
  "All Businesses",
  "Product Based",
  "Service Based",
  "Product and Service Based",
  "Other",
];

const PAGE_SIZE = 9;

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
      <rect x="3" y="3" width="18" height="18" rx="5" />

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
// BUSINESS LOGO COMPONENT
// ========================================

function StartupLogo({ startup }) {
  const [failedLogo, setFailedLogo] = useState("");

  const logoUrl = getSafeUrl(startup.logo);

  const showLogo =
    logoUrl && failedLogo !== logoUrl;

  return (
    <div
      className="startup-initials"
      style={{
        overflow: "hidden",
      }}
    >
      {showLogo ? (
        <img
          src={logoUrl}
          alt={`${startup.businessName} logo`}
          loading="lazy"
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
// STARTUP CARD COMPONENT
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

      {/* CARD INFORMATION */}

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

        {/* VIEW BUSINESS PROFILE */}

        <Link
          to={`/startup/explore/${startup._id}`}
          className="startup-profile-btn"
        >
          View Profile
          <ArrowUpRight size={15} />
        </Link>

      </div>

      {/* CARD INDEX */}

      <span className="startup-index">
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

  // FILTER STATES

  const [activeCategory, setActiveCategory] =
    useState("All Businesses");

  const [search, setSearch] = useState("");

  const [sortBy, setSortBy] = useState("Trending");

  const [currentPage, setCurrentPage] = useState(1);

  // API STATES

  const [businesses, setBusinesses] = useState([]);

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

  // ========================================
  // FETCH BUSINESSES FROM BACKEND
  // ========================================

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    const fetchBusinesses = async () => {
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

        // Handle a page that no longer exists.
        if (currentPage > lastPage) {
          setCurrentPage(lastPage);
          return;
        }

        setBusinesses(response.businesses || []);

        setPagination(nextPagination);

      } catch (err) {
        if (cancelled) return;

        setBusinesses([]);

        setError(
          err.message ||
            "Unable to load businesses. Please try again."
        );

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    // Avoid sending a request for every quick keystroke.

    const timeoutId = setTimeout(
      fetchBusinesses,
      search.trim() ? 300 : 0
    );

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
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

    const fetchFeaturedStartup = async () => {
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

      } catch {
        if (!cancelled) {
          setFeaturedStartup(null);
          setTotalBusinesses(null);
        }
      }
    };

    fetchFeaturedStartup();

    return () => {
      cancelled = true;
    };

  }, [retryCount]);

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

  // ========================================
  // PAGE CHANGE
  // ========================================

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
        behavior: "smooth",
        block: "start",
      });
  };

  // ========================================
  // CLEAR FILTERS
  // ========================================

  const clearFilters = () => {
    setSearch("");
    setActiveCategory("All Businesses");
    setSortBy("Trending");
    setCurrentPage(1);
  };

  return (
    <>
      <main className="explore-page" id="top">

        {/* PAGE HEADING - FIRST PAGE ONLY */}

        {currentPage === 1 && (
          <section className="explore-header">

            <div>
              <span className="explore-eyebrow">
                <span className="explore-dot"></span>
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

            <div className="explore-header-stat">

              <strong>
                {totalBusinesses === null
                  ? "—"
                  : String(totalBusinesses).padStart(2, "0")}
              </strong>

              <span>Listed companies</span>

            </div>

          </section>
        )}

        {/* FILTER AND SEARCH */}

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

            {/* SEARCH */}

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

            {/* SORT */}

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

        {/* FEATURED STARTUP - FIRST PAGE ONLY */}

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

                {/* ACTUAL VIEWS */}

                <div className="featured-stat-card">

                  <TrendingUp size={20} />

                  <strong>
                    {featuredStartup.views || 0}
                  </strong>

                  <span>Profile views</span>

                </div>

                {/* BUSINESS LISTING YEAR */}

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

                {/* CITY */}

                <div className="featured-stat-card">

                  <MapPin size={20} />

                  <strong>
                    {featuredStartup.city}
                  </strong>

                  <span>Location</span>

                </div>

              </div>

              <div className="featured-decoration">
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

            /* DYNAMIC BUSINESS CARDS */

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

          {/* BACKEND PAGINATION */}

          {!loading && !error && totalPages > 1 && (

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

        {!authLoading &&
          isAuthenticated &&
          isBusinessOwner && (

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