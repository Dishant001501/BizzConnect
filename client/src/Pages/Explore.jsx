
import { useMemo, useState } from "react";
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
  ChevronRight
} from "lucide-react";

import { startups } from "../data/ExploreData.js";
import Footer from "../Components/Footer.jsx";
import "../Styles/Explore.css";

const categories = [
  "All Sectors",
  "FinTech",
  "AI & SaaS",
  "CleanTech",
  "HealthTech",
  "Logistics",
  "AgriTech",
  "E-Commerce"
];

const PAGE_SIZE = 9;

// Instagram icon — inline SVG avoids lucide-react version issues.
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
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Explore() {
  const [activeCategory, setActiveCategory] = useState("All Sectors");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("Trending");
  const [currentPage, setCurrentPage] = useState(1);

  // FILTER AND SEARCH STARTUPS
  const filteredStartups = useMemo(() => {
    let result = startups.filter((startup) => {
      const matchesCategory =
        activeCategory === "All Sectors" ||
        startup.category === activeCategory;

      const searchText =
        `${startup.name} ${startup.category} ${startup.location} ${startup.description}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });

    // SORTING
    if (sortBy === "Trending") {
      result.sort((a, b) => b.growth - a.growth);
    } else if (sortBy === "Latest") {
      result.sort((a, b) => b.year - a.year);
    } else if (sortBy === "A-Z") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [activeCategory, search, sortBy]);

  // PAGINATION
  const totalPages = Math.ceil(filteredStartups.length / PAGE_SIZE);

  const paginatedStartups = filteredStartups.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // FEATURED STARTUP
  const featuredStartup = startups.find(
    (startup) => startup.featured
  );

  // FILTER HANDLERS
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

  // PAGE CHANGE
  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);

    document.querySelector(".explore-toolbar")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setActiveCategory("All Sectors");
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
                Discover innovative companies, emerging founders and
                the next generation of Indian businesses.
              </p>
            </div>

            <div className="explore-header-stat">
              <strong>
                {String(startups.length).padStart(2, "0")}
              </strong>

              <span>Featured companies</span>
            </div>
          </section>
        )}

        {/* FILTER AND SEARCH */}
        <section className="explore-toolbar">
          <div className="explore-categories">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category
                    ? "category-btn active"
                    : "category-btn"
                }
                onClick={() => handleCategoryChange(category)}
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
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>

            <div className="explore-sort">
              <SlidersHorizontal size={16} />

              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                aria-label="Sort startups"
              >
                <option value="Trending">Trending</option>
                <option value="Latest">Latest</option>
                <option value="A-Z">A to Z</option>
              </select>
            </div>
          </div>
        </section>

        {/* FEATURED STARTUP - FIRST PAGE ONLY */}
        {currentPage === 1 &&
          featuredStartup &&
          activeCategory === "All Sectors" &&
          !search && (
            <section className="explore-featured">
              <div className="featured-content">
                <span className="featured-label">
                  <Sparkles size={13} />
                  EDITOR'S SPOTLIGHT
                </span>

                <span className="featured-category">
                  {featuredStartup.category}
                </span>

                <h2>{featuredStartup.name}</h2>

                <p>{featuredStartup.description}</p>

                <Link
                  to={`/startup/explore/${featuredStartup.id}`}
                  className="featured-link"
                >
                  Explore Company
                  <ArrowUpRight size={17} />
                </Link>
              </div>

              <div className="featured-stats">
                <div className="featured-stat-card">
                  <TrendingUp size={20} />
                  <strong>{featuredStartup.growth}%</strong>
                  <span>Growth index</span>
                </div>

                <div className="featured-stat-card">
                  <Building2 size={20} />
                  <strong>{featuredStartup.year}</strong>
                  <span>Founded</span>
                </div>

                <div className="featured-stat-card">
                  <MapPin size={20} />
                  <strong>{featuredStartup.location}</strong>
                  <span>Headquarters</span>
                </div>
              </div>

              <div className="featured-decoration">B.</div>
            </section>
          )}

        {/* STARTUP LISTING */}
        <section className="explore-listing">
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
              {filteredStartups.length.toString().padStart(2, "0")} COMPANIES
            </span>
          </div>

          {/* STARTUP CARDS */}
          {paginatedStartups.length > 0 ? (
            <div className="startup-grid">
              {paginatedStartups.map((startup, index) => (
                <article className="startup-card" key={startup.id}>

                  {/* CARD TOP */}
                  <div className="startup-card-top">
                    <div className="startup-initials">
                      {startup.initials}
                    </div>

                    <span className="startup-location">
                      <MapPin size={13} />
                      {startup.location}
                    </span>
                  </div>

                  {/* CARD INFORMATION */}
                  <span className="startup-category">
                    {startup.category}
                  </span>

                  <h3>{startup.name}</h3>

                  <p>{startup.description}</p>

                  {/* CARD FOOTER */}
                  <div className="startup-card-bottom">
                    <div className="startup-socials">
                      <a
                        href={
                          startup.website && startup.website !== "#"
                            ? startup.website
                            : undefined
                        }
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${startup.name} website`}
                      >
                        <Globe size={15} />
                      </a>

                      <a
                        href={
                          startup.instagram && startup.instagram !== "#"
                            ? startup.instagram
                            : undefined
                        }
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${startup.name} Instagram`}
                      >
                        <InstagramIcon size={15} />
                      </a>
                    </div>

                    {/* CONNECTED VIEW PROFILE BUTTON */}
                    <Link
                      to={`/startup/explore/${startup.id}`}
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
              ))}
            </div>
          ) : (
            /* EMPTY STATE */
            <div className="explore-empty">
              <Search size={30} />

              <h3>No startups found</h3>

              <p>
                Try another search term or select a different sector.
              </p>

              <button onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <nav
              className="explore-pagination"
              aria-label="Startup pages"
            >
              <button
                className="pagination-arrow"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  key={page}
                  className={
                    currentPage === page
                      ? "pagination-number active"
                      : "pagination-number"
                  }
                  onClick={() => handlePageChange(page)}
                  aria-label={`Page ${page}`}
                  aria-current={
                    currentPage === page ? "page" : undefined
                  }
                >
                  {page}
                </button>
              ))}

              <button
                className="pagination-arrow"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </nav>
          )}
        </section>

        {/* BOTTOM CTA */}
        <section className="explore-cta">
          <div>
            <span>ARE YOU BUILDING SOMETHING?</span>

            <h2>
              Your startup deserves to be discovered.
            </h2>
          </div>

          <a href="#" className="explore-cta-btn">
            List Your Startup
            <ArrowUpRight size={18} />
          </a>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Explore;
