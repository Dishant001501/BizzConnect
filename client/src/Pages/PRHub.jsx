import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Search,
  SlidersHorizontal
} from "lucide-react";

import Footer from "../Components/Footer.jsx";

import {
  pageContent,
  categories,
  latestUpdates,
  prReleases
} from "../data/prReleases.js";

import "../Styles/PRHub.css";

const CARDS_PER_PAGE = 20;

/* Text that scrolls (right to left) in the divider strip.
   The first two come from your data file; add or edit the rest freely. */
const tickerItems = [
  pageContent.dividerLeft,
  pageContent.dividerRight,
  "FROM FIRST IDEA TO FIRST CUSTOMER",
  "BUILT BY FOUNDERS, FOR FOUNDERS",
  "FUNDING. LAUNCHES. BREAKTHROUGHS.",
  "EVERY UNICORN STARTED WITH ONE PITCH",
  "SHIP FAST. LEARN FASTER.",
  "INDIA'S STARTUP STORIES, TOLD FIRST"
];

/* Release shown in the big banner at the top (first one marked featured) */
const featured = prReleases.find((release) => release.featured) ?? prReleases[0];

/* =========================================
   BENTO LAYOUT
   The grid has 4 columns. A narrow card takes 1 column and a wide
   card takes 2, so every row below adds up to 4 columns.
   These 6 rows = exactly 20 cards = one full page.
   Add as many releases as you like: the layout is built
   automatically, so new cards always keep the same structure.
========================================= */
const ROW_PATTERNS = [
  ["wide", "narrow", "narrow"],
  ["narrow", "narrow", "narrow", "narrow"],
  ["narrow", "narrow", "wide"],
  ["narrow", "wide", "narrow"],
  ["narrow", "narrow", "narrow", "narrow"],
  ["narrow", "narrow", "wide"]
];

/* Returns a size ("narrow" | "wide" | "full") for each card on the page.
   If the last row is incomplete (for example after filtering or on
   the last page) it is stretched so no gaps appear in the grid. */
const getCardSizes = (count) => {
  const sizes = [];
  let row = 0;

  while (sizes.length < count) {
    const remaining = count - sizes.length;
    const pattern = ROW_PATTERNS[row % ROW_PATTERNS.length];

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
};

/* Page numbers with "…" for long lists: 1 … 4 5 6 … 12 */
const getPageList = (current, total) => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("…");
  for (let page = start; page <= end; page += 1) pages.push(page);
  if (end < total - 1) pages.push("…");

  pages.push(total);
  return pages;
};

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

/* Uses release.readTime when provided, otherwise estimates from the text */
const getReadTime = (release) =>
  release.readTime ??
  `${Math.max(
    2,
    Math.ceil(release.description.split(" ").length / 8)
  )} min read`;

function PRHub() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("latest");
  const [currentPage, setCurrentPage] = useState(1);
  const releasesRef = useRef(null);
  const isFirstRender = useRef(true);

  /* Page 1 shows the full page. Page 2 and beyond show only the
     filters and the cards. */
  const isFirstPage = currentPage === 1;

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
          release.description
        ].join(" ").toLowerCase();

        return matchesCategory && searchableText.includes(search);
      })
      .sort((a, b) =>
        sortOrder === "latest"
          ? new Date(b.date) - new Date(a.date)
          : new Date(a.date) - new Date(b.date)
      );
  }, [activeCategory, searchTerm, sortOrder]);

  const totalPages = Math.ceil(
    filteredReleases.length / CARDS_PER_PAGE
  );

  const displayedReleases = filteredReleases.slice(
    (currentPage - 1) * CARDS_PER_PAGE,
    currentPage * CARDS_PER_PAGE
  );

  const cardSizes = getCardSizes(displayedReleases.length);
  const pageList = getPageList(currentPage, totalPages);

  const rangeStart = (currentPage - 1) * CARDS_PER_PAGE + 1;
  const rangeEnd = rangeStart + displayedReleases.length - 1;

  const resetPage = () => setCurrentPage(1);

  const goToPage = (page) => setCurrentPage(page);

  /* After the page changes, scroll back to the top of the cards */
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    releasesRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }, [currentPage]);

  const changeCategory = (category) => {
    setActiveCategory(category);
    resetPage();
  };

  const changeSearch = (value) => {
    setSearchTerm(value);
    resetPage();
  };

  const changeSort = (value) => {
    setSortOrder(value);
    resetPage();
  };

  const clearFilters = () => {
    setSearchTerm("");
    setActiveCategory("All");
    setSortOrder("latest");
    resetPage();
  };

  return (
    <>
    <main
      id="top"
      className={`pr-page ${isFirstPage ? "" : "pr-page--list"}`}
    >
      {/* INTRO + DIVIDER (page 1 only) */}
      {isFirstPage && (
      <>
      {/* LEAD BANNER + LATEST ON THE WIRE */}
      <section className="pr-lead">
        <article className="pr-lead-banner">
          <img
            className="pr-lead-image"
            src={featured.image}
            alt={`${featured.company} announcement`}
          />

          <span className="pr-lead-stamp">PUBLISHED</span>

          <div className="pr-lead-content">
            <div className="pr-lead-meta">
              <span className="pr-lead-company">{featured.company}</span>
              <span className="pr-lead-info">
                {getReadTime(featured)} · {featured.category}
              </span>
            </div>

            <h1>{featured.title}</h1>
            <p>{featured.description}</p>

            <button
              type="button"
              className="pr-lead-link"
              onClick={() =>
                console.log("Selected press release:", featured)
              }
            >
              Read the full release <ArrowRight size={16} />
            </button>
          </div>
        </article>

        <aside className="pr-wire">
          <div className="pr-wire-heading">
            <h2>{pageContent.latestTitle}</h2>
            <span>{pageContent.latestBadge}</span>
          </div>

          <div className="pr-wire-list">
            {latestUpdates.map((item) => (
              <article className="pr-wire-item" key={item.id}>
                <span className="pr-wire-dot" />

                <div className="pr-wire-text">
                  <div className="pr-wire-meta">
                    {formatDate(item.date)} · {item.company}
                  </div>
                  <h3>{item.title}</h3>
                </div>
              </article>
            ))}
          </div>
        </aside>
      </section>

      {/* DIVIDER */}
      <div className="pr-editorial-divider">
        <div className="pr-ticker">
          <div className="pr-ticker-track">
            {[0, 1].map((copy) => (
              <div
                className="pr-ticker-group"
                key={copy}
                aria-hidden={copy === 1 ? "true" : undefined}
              >
                {tickerItems.map((text) => (
                  <span className="pr-ticker-item" key={`${copy}-${text}`}>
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

      {/* PRESS RELEASES */}
      <section className="pr-releases-section" ref={releasesRef}>
        {isFirstPage && (
        <div className="pr-releases-heading">
          <div>
            <span className="pr-section-eyebrow">
              {pageContent.releasesEyebrow}
            </span>

            <h2>
              {pageContent.releasesTitle}{" "}
              <span>{pageContent.releasesHighlight}</span>
            </h2>

            <p>{pageContent.releasesDescription}</p>
          </div>

          <div className="pr-release-count">
            <strong>
              {String(filteredReleases.length).padStart(2, "0")}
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
              onChange={(event) => changeSearch(event.target.value)}
            />
          </div>

          <div className="pr-filter-tools">
            <div className="pr-category-list">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={`pr-category-btn ${
                    activeCategory === category ? "active" : ""
                  }`}
                  onClick={() => changeCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <label className="pr-sort-control">
              <SlidersHorizontal size={16} />
              <select
                value={sortOrder}
                onChange={(event) => changeSort(event.target.value)}
              >
                <option value="latest">Latest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>
        </div>

        {/* CARD GRID (bento layout - every card has an image) */}
        {displayedReleases.length > 0 ? (
          <div className="pr-card-grid">
            {displayedReleases.map((release, index) => {
              const size = cardSizes[index];

              return (
                <article
                  key={release.id}
                  className={`pr-card pr-card--${size}`}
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
                        {getReadTime(release)} · {release.category}
                      </span>
                      <time>{formatDate(release.date)}</time>
                    </div>

                    <h3>{release.title}</h3>

                    <button
                      type="button"
                      className="pr-card-link"
                      onClick={() =>
                        console.log("Selected press release:", release)
                      }
                    >
                      Read release <ArrowRight size={14} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="pr-empty-state">
            <Search size={32} />
            <h3>No announcements found.</h3>
            <p>Try another search or choose a different category.</p>

            <button type="button" onClick={clearFilters}>
              Clear filters <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* PAGINATION - works together with the search and filters */}
        {filteredReleases.length > 0 && (
          <p className="pr-pagination-summary">
            SHOWING {rangeStart}–{rangeEnd} OF {filteredReleases.length}{" "}
            RELEASES
          </p>
        )}

        {totalPages > 1 && (
          <div className="pr-pagination">
            <button
              type="button"
              className="pr-page-arrow"
              disabled={currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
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
                    className={currentPage === page ? "active" : ""}
                    aria-current={currentPage === page ? "page" : undefined}
                    onClick={() => goToPage(page)}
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
              onClick={() => goToPage(currentPage + 1)}
            >
              NEXT
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </section>

      {/* SUBMIT BANNER + BOTTOM LINE (page 1 only) */}
      {isFirstPage && (
      <>
      <section className="pr-submit-banner">
        <div className="pr-submit-decoration">PR.</div>

        <div className="pr-submit-content">
          <span>{pageContent.submitEyebrow}</span>
          <h2>
            {pageContent.submitTitle}
            <br />
            <em>{pageContent.submitHighlight}</em>
          </h2>
        </div>

        <button
          type="button"
          className="pr-submit-button"
          onClick={() => console.log("Submit press release")}
        >
          {pageContent.submitButton}
          <ArrowUpRight size={20} />
        </button>
      </section>

      {/* BOTTOM LINE */}
      <div className="pr-page-bottom">
        <span>{pageContent.bottomLeft}</span>
        <span>{pageContent.bottomRight}</span>
      </div>
      </>
      )}
    </main>

    <Footer />
    </>
  );
}

export default PRHub;
