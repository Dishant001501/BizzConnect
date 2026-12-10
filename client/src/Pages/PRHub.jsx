import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { useAuth } from "../Context/AuthContext.jsx";
import Footer from "../Components/Footer.jsx";

import {
  pageContent,
  categories,
  latestUpdates,
  prReleases,
} from "../data/prReleases.js";

import "../Styles/PRHub.css";

const CARDS_PER_PAGE = 20;

// =========================================
// EDITORIAL TICKER
// =========================================

const tickerItems = [
  pageContent.dividerLeft,
  pageContent.dividerRight,
  "FROM FIRST IDEA TO FIRST CUSTOMER",
  "BUILT BY FOUNDERS, FOR FOUNDERS",
  "FUNDING. LAUNCHES. BREAKTHROUGHS.",
  "EVERY UNICORN STARTED WITH ONE PITCH",
  "SHIP FAST. LEARN FASTER.",
  "INDIA'S STARTUP STORIES, TOLD FIRST",
];

// =========================================
// FEATURED RELEASE
// =========================================

const featured =
  prReleases.find((release) => release.featured) ??
  prReleases[0];

// =========================================
// BENTO GRID LAYOUT
// =========================================

const ROW_PATTERNS = [
  ["wide", "narrow", "narrow"],
  ["narrow", "narrow", "narrow", "narrow"],
  ["narrow", "narrow", "wide"],
  ["narrow", "wide", "narrow"],
  ["narrow", "narrow", "narrow", "narrow"],
  ["narrow", "narrow", "wide"],
];

function getCardSizes(count) {
  const sizes = [];
  let row = 0;

  while (sizes.length < count) {
    const remaining = count - sizes.length;
    const pattern =
      ROW_PATTERNS[row % ROW_PATTERNS.length];

    if (remaining >= pattern.length) {
      sizes.push(...pattern);
    } else if (remaining === 1) {
      sizes.push("full");
    } else if (remaining === 2) {
      sizes.push("wide", "wide");
    } else {
      sizes.push("wide", "narrow", "narrow");
    }

    row += 1;
  }

  return sizes;
}

// =========================================
// PAGINATION NUMBERS
// =========================================

function getPageList(current, total) {
  if (total <= 7) {
    return Array.from(
      { length: total },
      (_, i) => i + 1
    );
  }

  const pages = [1];

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("…");

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (end < total - 1) pages.push("…");

  pages.push(total);

  return pages;
}

// =========================================
// DATE AND READING TIME
// =========================================

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

const getReadTime = (release) =>
  release.readTime ??
  `${Math.max(
    2,
    Math.ceil(release.description.split(" ").length / 8)
  )} min read`;

// =========================================
// MAIN PR HUB PAGE
// =========================================

function PRHub() {
  const navigate = useNavigate();

  const {
    loading: authLoading,
    isAuthenticated,
    isBusinessOwner,
  } = useAuth();

  const canPublish =
    !authLoading &&
    isAuthenticated &&
    isBusinessOwner;

  // FILTER STATES

  const [activeCategory, setActiveCategory] =
    useState("All");

  const [searchTerm, setSearchTerm] =
    useState("");

  const [sortOrder, setSortOrder] =
    useState("latest");

  const [currentPage, setCurrentPage] =
    useState(1);

  const releasesRef = useRef(null);
  const previousPage = useRef(currentPage);

  const isFirstPage = currentPage === 1;

  // SCROLL TO TOP ON PAGE ENTRY

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  // SCROLL ONLY WHEN PAGINATION CHANGES

  useEffect(() => {
    if (previousPage.current === currentPage) {
      return;
    }

    previousPage.current = currentPage;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    releasesRef.current?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  }, [currentPage]);

  // RELEASE PRESS
  // Public form access for frontend testing.
  // Actual publishing permission is checked in PublishArticle.

  const handleReleasePress = () => {
    navigate("/pr-hub/publish");
  };

  // FILTER AND SORT

  const filteredReleases = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return prReleases
      .filter((release) => {
        const matchesCategory =
          activeCategory === "All" ||
          release.category === activeCategory;

        const searchableText = [
          release.company,
          release.category,
          release.location,
          release.title,
          release.description,
        ]
          .join(" ")
          .toLowerCase();

        return (
          matchesCategory &&
          searchableText.includes(search)
        );
      })
      .sort((a, b) =>
        sortOrder === "latest"
          ? new Date(b.date) - new Date(a.date)
          : new Date(a.date) - new Date(b.date)
      );
  }, [activeCategory, searchTerm, sortOrder]);

  // PAGINATION

  const totalPages = Math.ceil(
    filteredReleases.length / CARDS_PER_PAGE
  );

  const displayedReleases = filteredReleases.slice(
    (currentPage - 1) * CARDS_PER_PAGE,
    currentPage * CARDS_PER_PAGE
  );

  const cardSizes = getCardSizes(
    displayedReleases.length
  );

  const pageList = getPageList(
    currentPage,
    totalPages
  );

  const rangeStart =
    (currentPage - 1) * CARDS_PER_PAGE + 1;

  const rangeEnd =
    rangeStart + displayedReleases.length - 1;

  const goToPage = (page) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === currentPage
    ) {
      return;
    }

    setCurrentPage(page);
  };

  // FILTER HANDLERS

  const changeCategory = (category) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  const changeSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const changeSort = (value) => {
    setSortOrder(value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setActiveCategory("All");
    setSortOrder("latest");
    setCurrentPage(1);
  };

  return (
    <>
      <main
        id="top"
        className={`pr-page ${
          isFirstPage ? "" : "pr-page--list"
        }`}
      >

        {/* =====================================
            EDITORIAL HEADER
        ===================================== */}

        {isFirstPage && (
          <header className="pr-top-header page-content-enter">

            <div className="pr-editorial-heading">

              <div className="pr-editorial-label">
                <span className="pr-editorial-dot" />
                THE BIZZCONNECT EDITORIAL
              </div>

              <h2>
                Stories that <em>matter.</em>
              </h2>

              <p>
                Perspectives, insights and stories
                shaping the world.
              </p>

            </div>

            <button
              type="button"
              className="pr-release-press-btn"
              onClick={handleReleasePress}
            >
              Release Press
              <ArrowUpRight size={18} />
            </button>

          </header>
        )}

        {/* =====================================
            FEATURED SECTION
        ===================================== */}

        {isFirstPage && (
          <>
            <section className="pr-lead">

              {featured && (
                <article className="pr-lead-banner">

                  <img
                    className="pr-lead-image"
                    src={featured.image}
                    alt={`${featured.company} announcement`}
                  />

                  <span className="pr-lead-stamp">
                    PUBLISHED
                  </span>

                  <div className="pr-lead-content">

                    <div className="pr-lead-meta">

                      <span className="pr-lead-company">
                        {featured.company}
                      </span>

                      <span className="pr-lead-info">
                        {getReadTime(featured)} ·{" "}
                        {featured.category}
                      </span>

                    </div>

                    <h1>{featured.title}</h1>

                    <p>{featured.description}</p>

                    <button
                      type="button"
                      className="pr-lead-link"
                      onClick={() =>
                        console.log(
                          "Selected press release:",
                          featured
                        )
                      }
                    >
                      Read the full release
                      <ArrowRight size={16} />
                    </button>

                  </div>

                </article>
              )}

              {/* LATEST ON THE WIRE */}

              <aside className="pr-wire">

                <div className="pr-wire-heading">
                  <h2>{pageContent.latestTitle}</h2>
                  <span>{pageContent.latestBadge}</span>
                </div>

                <div className="pr-wire-list">

                  {latestUpdates.map((item) => (
                    <article
                      className="pr-wire-item"
                      key={item.id}
                    >

                      <span className="pr-wire-dot" />

                      <div className="pr-wire-text">

                        <div className="pr-wire-meta">
                          {formatDate(item.date)} ·{" "}
                          {item.company}
                        </div>

                        <h3>{item.title}</h3>

                      </div>

                    </article>
                  ))}

                </div>

              </aside>

            </section>

            {/* =====================================
                EDITORIAL TICKER
            ===================================== */}

            <div className="pr-editorial-divider">

              <div className="pr-ticker">

                <div className="pr-ticker-track">

                  {[0, 1].map((copy) => (
                    <div
                      className="pr-ticker-group"
                      key={copy}
                      aria-hidden={
                        copy === 1 ? "true" : undefined
                      }
                    >

                      {tickerItems.map((text, index) => (
                        <span
                          className="pr-ticker-item"
                          key={`${copy}-${index}`}
                        >
                          {text}
                        </span>
                      ))}

                    </div>
                  ))}

                </div>

              </div>

            </div>

          </>
        )}

        {/* =====================================
            PRESS RELEASE COLLECTION
        ===================================== */}

        <section
          className="pr-releases-section"
          ref={releasesRef}
        >

          {isFirstPage && (
            <div className="pr-releases-heading">

              <div>

                <span className="pr-section-eyebrow">
                  {pageContent.releasesEyebrow}
                </span>

                <h2>
                  {pageContent.releasesTitle}{" "}
                  <span>
                    {pageContent.releasesHighlight}
                  </span>
                </h2>

                <p>
                  {pageContent.releasesDescription}
                </p>

              </div>

              <div className="pr-release-count">

                <strong>
                  {String(
                    filteredReleases.length
                  ).padStart(2, "0")}
                </strong>

                <span>PRESS RELEASES</span>

              </div>

            </div>
          )}

          {/* SEARCH AND FILTERS */}

          <div className="pr-filter-area">

            <div className="pr-search-box">

              <Search size={19} />

              <input
                type="text"
                placeholder={pageContent.searchPlaceholder}
                value={searchTerm}
                aria-label="Search press releases"
                onChange={(event) =>
                  changeSearch(event.target.value)
                }
              />

            </div>

            <div className="pr-filter-tools">

              <div className="pr-category-list">

                {categories.map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={`pr-category-btn ${
                      activeCategory === category
                        ? "active"
                        : ""
                    }`}
                    aria-pressed={
                      activeCategory === category
                    }
                    onClick={() =>
                      changeCategory(category)
                    }
                  >
                    {category}
                  </button>
                ))}

              </div>

              <label className="pr-sort-control">

                <SlidersHorizontal size={16} />

                <select
                  value={sortOrder}
                  aria-label="Sort press releases"
                  onChange={(event) =>
                    changeSort(event.target.value)
                  }
                >
                  <option value="latest">
                    Latest first
                  </option>

                  <option value="oldest">
                    Oldest first
                  </option>
                </select>

              </label>

            </div>

          </div>

          {/* =====================================
              PRESS RELEASE CARDS
          ===================================== */}

          {displayedReleases.length > 0 ? (
            <div className="pr-card-grid">

              {displayedReleases.map((release, index) => (
                <article
                  key={release.id}
                  className={`pr-card pr-card--${cardSizes[index]}`}
                >

                  <div className="pr-card-image">

                    <img
                      src={release.image}
                      alt={`${release.company} announcement`}
                      loading="lazy"
                    />

                    <span className="pr-card-company">
                      {release.company}
                    </span>

                  </div>

                  <div className="pr-card-content">

                    <div className="pr-card-meta">

                      <span>
                        {getReadTime(release)} ·{" "}
                        {release.category}
                      </span>

                      <time>
                        {formatDate(release.date)}
                      </time>

                    </div>

                    <h3>{release.title}</h3>

                    <button
                      type="button"
                      className="pr-card-link"
                      onClick={() =>
                        console.log(
                          "Selected press release:",
                          release
                        )
                      }
                    >
                      Read release
                      <ArrowRight size={14} />
                    </button>

                  </div>

                </article>
              ))}

            </div>
          ) : (
            <div className="pr-empty-state">

              <Search size={32} />

              <h3>No announcements found.</h3>

              <p>
                Try another search or choose a
                different category.
              </p>

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear filters
                <ArrowRight size={16} />
              </button>

            </div>
          )}

          {/* PAGINATION SUMMARY */}

          {filteredReleases.length > 0 && (
            <p className="pr-pagination-summary">

              SHOWING {rangeStart}–{rangeEnd} OF{" "}
              {filteredReleases.length} RELEASES

            </p>
          )}

          {/* PAGINATION CONTROLS */}

          {totalPages > 1 && (
            <div className="pr-pagination">

              <button
                type="button"
                className="pr-page-arrow"
                disabled={currentPage === 1}
                onClick={() =>
                  goToPage(currentPage - 1)
                }
              >
                <ArrowLeft size={15} />
                PREVIOUS
              </button>

              <div className="pr-page-numbers">

                {pageList.map((page, index) =>
                  page === "…" ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="pr-page-ellipsis"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      type="button"
                      key={page}
                      className={
                        currentPage === page
                          ? "active"
                          : ""
                      }
                      aria-current={
                        currentPage === page
                          ? "page"
                          : undefined
                      }
                      onClick={() =>
                        goToPage(page)
                      }
                    >
                      {page}
                    </button>
                  )
                )}

              </div>

              <button
                type="button"
                className="pr-page-arrow"
                disabled={currentPage === totalPages}
                onClick={() =>
                  goToPage(currentPage + 1)
                }
              >
                NEXT
                <ArrowRight size={15} />
              </button>

            </div>
          )}

        </section>

        {/* =====================================
            BOTTOM RELEASE PRESS BANNER
        ===================================== */}

        {isFirstPage && canPublish && (
          <section className="pr-submit-banner">

            <div className="pr-submit-decoration">
              PR.
            </div>

            <div className="pr-submit-content">

              <span>
                {pageContent.submitEyebrow}
              </span>

              <h2>
                {pageContent.submitTitle}

                <br />

                <em>
                  {pageContent.submitHighlight}
                </em>
              </h2>

            </div>

            <button
              type="button"
              className="pr-submit-button"
              onClick={handleReleasePress}
            >
              Release Press
              <ArrowUpRight size={20} />
            </button>

          </section>
        )}

        {/* PAGE BOTTOM */}

        {isFirstPage && (
          <div className="pr-page-bottom">

            <span>
              {pageContent.bottomLeft}
            </span>

            <span>
              {pageContent.bottomRight}
            </span>

          </div>
        )}

      </main>

      <Footer />
    </>
  );
}

export default PRHub;