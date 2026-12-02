
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  MapPin,
  ArrowUpRight,
  Globe,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal
} from "lucide-react";

import { topStartups } from "../data/TopStartupsData.js";
import Footer from "../Components/Footer.jsx";
import "../Styles/TopStartups.css";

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

function TopStartups() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All Cities");
  const [category, setCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("Trending");
  const [currentPage, setCurrentPage] = useState(1);

  // GET UNIQUE CITIES
  const cities = useMemo(() => {
    return [
      "All Cities",
      ...new Set(topStartups.map((startup) => startup.location))
    ];
  }, []);

  // AVAILABLE CATEGORIES
  const categories = [
    "All Categories",
    "FinTech",
    "AI & SaaS",
    "CleanTech",
    "HealthTech",
    "Logistics",
    "AgriTech",
    "E-Commerce"
  ];

  // SEARCH, FILTER AND SORT
  const filteredStartups = useMemo(() => {
    let result = topStartups.filter((startup) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        startup.name.toLowerCase().includes(searchText) ||
        startup.category.toLowerCase().includes(searchText) ||
        startup.location.toLowerCase().includes(searchText) ||
        startup.description.toLowerCase().includes(searchText);

      const matchesCity =
        city === "All Cities" || startup.location === city;

      const matchesCategory =
        category === "All Categories" ||
        startup.category === category;

      return matchesSearch && matchesCity && matchesCategory;
    });

    if (sortBy === "Trending") {
      result.sort((a, b) => b.growth - a.growth);
    } else if (sortBy === "Latest") {
      result.sort((a, b) => b.year - a.year);
    } else if (sortBy === "A-Z") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [search, city, category, sortBy]);

  // PAGINATION
  const totalPages = Math.ceil(filteredStartups.length / PAGE_SIZE);

  const paginatedStartups = filteredStartups.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // FILTER HANDLERS
  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleCity = (value) => {
    setCity(value);
    setCurrentPage(1);
  };

  const handleCategory = (value) => {
    setCategory(value);
    setCurrentPage(1);
  };

  const handleSort = (value) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setCity("All Cities");
    setCategory("All Categories");
    setSortBy("Trending");
    setCurrentPage(1);
  };

  // CHANGE PAGE
  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);

    document.querySelector(".topstartups-toolbar")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  return (
    <>
      <main className="topstartups-page">

        {/* SEARCH AND FILTER SECTION */}
        <section className="topstartups-toolbar">
          <div className="topstartups-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search by startup name, products, keywords..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          {/* CITY FILTER */}
          <div className="topstartups-select">
            <MapPin size={16} />

            <select
              value={city}
              onChange={(e) => handleCity(e.target.value)}
            >
              {cities.map((item) => (
                <option key={item} value={item}>
                  {item === "All Cities" ? item + " (India)" : item}
                </option>
              ))}
            </select>
          </div>

          {/* CATEGORY FILTER */}
          <div className="topstartups-select">
            <SlidersHorizontal size={16} />

            <select
              value={category}
              onChange={(e) => handleCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <button
            className="topstartups-search-btn"
            onClick={() => goToPage(1)}
          >
            Search Directory
            <ArrowUpRight size={16} />
          </button>
        </section>

        {/* STARTUP LIST SECTION */}
        <section className="topstartups-list">

          {/* HEADING AND SORT */}
          <div className="topstartups-heading">
            <div>
              <span className="topstartups-eyebrow">
                BHARAT STARTUP DIRECTORY
              </span>

              <h1>Startups & Small Businesses</h1>

              <p>
                Discover innovative businesses shaping India's future.
              </p>
            </div>

            <div className="topstartups-sort">
              <label>Sort by:</label>

              <select
                value={sortBy}
                onChange={(e) => handleSort(e.target.value)}
              >
                <option value="Trending">Trending</option>
                <option value="Latest">Latest</option>
                <option value="A-Z">A-Z</option>
              </select>
            </div>
          </div>

          {/* STARTUP CARDS */}
          {paginatedStartups.length > 0 ? (
            <div className="topstartups-grid">
              {paginatedStartups.map((startup) => (
                <article
                  className="topstartup-card"
                  key={startup.id}
                >

                  {/* CARD TOP */}
                  <div className="topstartup-card-top">
                    <div className="topstartup-initials">
                      {startup.initials}
                    </div>

                    <span className="topstartup-location">
                      <MapPin size={12} />
                      {startup.location}
                    </span>
                  </div>

                  {/* CARD INFORMATION */}
                  <div className="topstartup-info">
                    <span className="topstartup-category">
                      {startup.category}
                    </span>

                    <h3>{startup.name}</h3>

                    <p>{startup.description}</p>
                  </div>

                  {/* CARD FOOTER */}
                  <div className="topstartup-card-bottom">
                    <div className="topstartup-socials">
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
                      to={`/startup/top-startups/${startup.id}`}
                      className="topstartup-profile-btn"
                    >
                      View Profile
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="topstartups-empty">
              <Search size={30} />

              <h3>No startups found</h3>

              <p>
                Try changing your search or filters.
              </p>

              <button onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="topstartups-pagination">
              <button
                className="topstartup-page-arrow"
                disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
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
                  className={`topstartup-page-number ${
                    currentPage === page ? "active" : ""
                  }`}
                  onClick={() => goToPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                className="topstartup-page-arrow"
                disabled={currentPage === totalPages}
                onClick={() => goToPage(currentPage + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}

          {/* RESULTS COUNT */}
          <div className="topstartups-results-count">
            Showing{" "}
            {filteredStartups.length === 0
              ? 0
              : (currentPage - 1) * PAGE_SIZE + 1}
            {" - "}
            {Math.min(
              currentPage * PAGE_SIZE,
              filteredStartups.length
            )}
            {" of "}
            {filteredStartups.length} startups
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default TopStartups;
