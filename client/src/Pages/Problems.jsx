
import { useState, useEffect, useRef } from "react";

import {
  ArrowUpRight,
  Heart,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import useAutoRefresh from "../Hooks/useAutoRefresh.js";
import { useAuth } from "../Context/AuthContext";
import Footer from "../Components/Footer.jsx";

import {
  getTopProblems,
  getAllProblems,
  getCategoryCounts,
  getMyLikedProblems,
  likeProblem,
  unlikeProblem,
  createProblem,
} from "../Services/problemService";

import "../Styles/Problems.css";

// ========================================
// CONFIGURATION
// ========================================

const AUTO_REFRESH_INTERVAL = 5000;
const PROBLEMS_PER_PAGE = 8;

const PROBLEM_EVENTS_URL = `${
  (
    import.meta.env.VITE_PROBLEM_API_URL ||
    "http://localhost:5000/api/problems"
  ).replace(/\/+$/, "")
}/events`;

const topProblemThemes = [
  "lime",
  "dark",
  "green",
  "white",
  "lime",
  "dark",
  "white",
  "lime",
  "dark",
  "lime",
];

const topCategoryLabels = {
  "B2B Services": "B2B",
  "Fintech & Credit": "FINTECH",
  "Logistics & Supply": "LOGISTICS",
  "Agritech & Rural": "AGRITECH",
  Healthcare: "HEALTHCARE",
  "EV & Climate": "EV",
  "Other Sectors": "OTHER",
};

const categories = [
  "B2B Services",
  "Fintech & Credit",
  "Logistics & Supply",
  "Agritech & Rural",
  "Healthcare",
  "EV & Climate",
  "Other Sectors",
];

// ========================================
// TOP PROBLEM CARD
// ========================================

function TopProblemCard({ problem }) {
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);

  const titleId = `problem-popup-title-${problem.id}`;

  const openProblem = () => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeProblem = () => {
    dialogRef.current?.close();
  };

  const handleBackdropClick = (event) => {
    if (event.target !== event.currentTarget) return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      closeProblem();
    }
  };

  return (
    <article className={`problem-card ${problem.theme}`}>
      <div className="problem-card-top">
        <span className="problem-category">
          {problem.category}
        </span>

        <span
          className="problem-number"
          aria-hidden="true"
        >
          {problem.number}
        </span>
      </div>

      <div className="problem-card-content">
        <span className="problem-index">
          #{problem.number} / PROBLEM STATEMENT
        </span>

        <h2>{problem.title}</h2>
        <p>{problem.description}</p>
      </div>

      <button
        ref={triggerRef}
        type="button"
        className="problem-card-open"
        onClick={openProblem}
        aria-label={`View problem: ${problem.title}`}
        aria-haspopup="dialog"
      />

      {/* PROBLEM POPUP */}

      <dialog
        ref={dialogRef}
        className="problem-detail-dialog"
        aria-labelledby={titleId}
        onClick={handleBackdropClick}
        onClose={() =>
          triggerRef.current?.focus({
            preventScroll: true,
          })
        }
      >
        <div className="problem-popup-flip">
          <div
            className="problem-popup-back"
            aria-hidden="true"
          >
            <span>{problem.number}</span>
          </div>

          <div className="problem-popup-card">
            <button
              type="button"
              className="problem-popup-close"
              onClick={closeProblem}
              aria-label="Close problem details"
            >
              <X size={20} />
            </button>

            <span
              className="problem-popup-number"
              aria-hidden="true"
            >
              {problem.number}
            </span>

            <div className="problem-popup-header">
              <span className="problem-popup-category">
                {problem.category}
              </span>
            </div>

            <div className="problem-popup-content">
              <span className="problem-popup-index">
                #{problem.number} / PROBLEM STATEMENT
              </span>

              <h2 id={titleId}>
                {problem.title}
              </h2>

              <div
                className="problem-popup-divider"
                aria-hidden="true"
              />

              <p>{problem.description}</p>
            </div>
          </div>
        </div>
      </dialog>
    </article>
  );
}

// ========================================
// CATEGORY FILTER COMPONENT
// ========================================

function ProblemFilters({
  categoryCounts,
  countsLoading,
  countsError,
  onRetry,
  selectedCategories,
  onCategoryChange,
  onClearFilters,
}) {
  return (
    <aside className="filter-category">
      <div className="filter-heading">
        <h4>FILTER BY CATEGORY</h4>

        {selectedCategories.length > 0 && (
          <button
            type="button"
            className="clear-filters"
            onClick={onClearFilters}
          >
            Clear
          </button>
        )}
      </div>

      <div className="filter-options">
        {categories.map((category, index) => {
          const count = categoryCounts[category] ?? 0;

          return (
            <label
              className={`filter-item ${
                selectedCategories.includes(category)
                  ? "selected"
                  : ""
              }`}
              key={category}
              htmlFor={`problem-category-${index}`}
            >
              <input
                type="checkbox"
                id={`problem-category-${index}`}
                checked={selectedCategories.includes(
                  category
                )}
                onChange={() =>
                  onCategoryChange(category)
                }
              />

              <span className="filter-label">
                {category}
              </span>

              <span className="filter-count">
                {countsLoading || countsError
                  ? "[--]"
                  : `[${String(count).padStart(2, "0")}]`}
              </span>
            </label>
          );
        })}
      </div>

      {countsError && (
        <div
          className="problem-form-error"
          role="alert"
        >
          <p>Unable to load category counts.</p>

          <button
            type="button"
            className="clear-filters"
            onClick={onRetry}
          >
            Retry
          </button>
        </div>
      )}
    </aside>
  );
}

// ========================================
// PROBLEM LIST CARD
// ========================================

function ProblemListCard({
  problem,
  index,
  liked,
  expanded,
  onLike,
  onExpand,
  likeDisabled = false,
  likePending = false,
  isAuthenticated = false,
}) {
  const descriptionId = `description-${problem.id}`;

  const handleCardClick = () => {
    const selection = window.getSelection();

    if (selection && selection.toString().trim()) {
      return;
    }

    onExpand();
  };

  return (
    <article
      className={`problem-list-card ${
        expanded ? "expanded" : ""
      }`}
      onClick={handleCardClick}
    >
      <div className="problem-list-row">
        <span className="list-problem-number">
          {String(index).padStart(2, "0")}
        </span>

        <div className="list-problem-content">
          <h3>{problem.title}</h3>

          <div className="problem-meta">
            <span className="list-category">
              {problem.category}
            </span>

            <span className="meta-dot">•</span>

            <span>
              {problem.region || "Not Specified"}
            </span>
          </div>
        </div>

        <div className="problem-list-actions">
          <button
            type="button"
            className={`problem-like-btn ${
              liked ? "liked" : ""
            }`}
            onClick={(event) => {
              event.stopPropagation();
              onLike();
            }}
            disabled={likeDisabled}
            aria-busy={likePending}
            aria-pressed={liked}
            aria-label={
              liked ? "Remove like" : "Like problem"
            }
            title={
              likePending
                ? "Updating like..."
                : !isAuthenticated
                  ? "Please sign in to like this problem"
                  : likeDisabled
                    ? "Like functionality temporarily unavailable"
                    : liked
                      ? "Remove like"
                      : "Like problem"
            }
          >
            <Heart
              size={15}
              fill={liked ? "currentColor" : "none"}
            />

            <span>{problem.likesCount ?? 0}</span>
          </button>

          <button
            type="button"
            className="problem-expand-btn"
            onClick={(event) => {
              event.stopPropagation();
              onExpand();
            }}
            aria-label={
              expanded
                ? "Collapse description"
                : "Expand description"
            }
            aria-expanded={expanded}
            aria-controls={descriptionId}
          >
            {expanded ? (
              <Minus size={17} />
            ) : (
              <Plus size={17} />
            )}
          </button>
        </div>
      </div>

      <div
        id={descriptionId}
        className={`problem-expand-wrapper ${
          expanded ? "is-open" : ""
        }`}
        aria-hidden={!expanded}
      >
        <div className="problem-expand-inner">
          <div className="problem-expanded-content">
            <span>ABOUT THIS PROBLEM</span>
            <p>{problem.description}</p>
          </div>
        </div>
      </div>
    </article>
  );
}

// ========================================
// PAGINATION COMPONENT
// ========================================

function ProblemsPagination({
  currentPage,
  totalPages,
  onPageChange,
  loading,
}) {
  const firstPage = Math.max(
    1,
    Math.min(currentPage - 2, totalPages - 4)
  );

  const lastPage = Math.min(
    totalPages,
    firstPage + 4
  );

  const pageNumbers = Array.from(
    {
      length: Math.max(
        0,
        lastPage - firstPage + 1
      ),
    },
    (_, index) => firstPage + index
  );

  if (totalPages === 0) return null;

  return (
    <div className="problems-pagination">
      <span className="pagination-info">
        PAGE {String(currentPage).padStart(2, "0")} OF{" "}
        {String(totalPages).padStart(2, "0")}
      </span>

      <div className="pagination-buttons">
        <button
          type="button"
          onClick={() =>
            onPageChange(currentPage - 1)
          }
          disabled={currentPage <= 1 || loading}
          aria-label="Previous page"
        >
          <ChevronLeft size={14} />
          PREV
        </button>

        {pageNumbers.map((page) => (
          <button
            type="button"
            key={page}
            className={
              currentPage === page ? "active" : ""
            }
            onClick={() => onPageChange(page)}
            disabled={loading}
            aria-current={
              currentPage === page ? "page" : undefined
            }
          >
            {String(page).padStart(2, "0")}
          </button>
        ))}

        <button
          type="button"
          onClick={() =>
            onPageChange(currentPage + 1)
          }
          disabled={
            currentPage >= totalPages || loading
          }
          aria-label="Next page"
        >
          NEXT
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

// ========================================
// SUBMIT PROBLEM FORM
// ========================================

function SubmitProblemForm({
  onSubmit,
  onClose,
  submitting = false,
  authLoading = false,
  canSubmit = false,
  submissionError = "",
}) {
  const [error, setError] = useState("");

  const submitDisabled =
    submitting || authLoading || !canSubmit;

  const handleSubmit = (event) => {
    event.preventDefault();

    if (submitDisabled) return;

    const formData = new FormData(
      event.currentTarget
    );

    const title = formData.get("title").trim();
    const description = formData
      .get("description")
      .trim();
    const category = formData.get("category");
    const region = formData.get("region").trim();

    if (!title || !description || !category) {
      setError(
        "Please enter a title, category and description."
      );

      return;
    }

    setError("");

    onSubmit({
      title,
      category,
      description,
      region,
    });
  };

  return (
    <div className="submit-problem-form">
      <div className="submit-form-heading">
        <div>
          <h2>Submit a Problem</h2>

          <p>
            Share a real-world challenge that needs an
            innovative solution.
          </p>
        </div>

        <button
          type="button"
          className="close-submit-form"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close form"
        >
          <X size={21} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="problem-form-field">
          <label htmlFor="new-problem-title">
            Problem Title
          </label>

          <input
            type="text"
            id="new-problem-title"
            name="title"
            placeholder="Enter your problem title"
            maxLength={180}
            disabled={submitting}
            required
          />
        </div>

        <div className="problem-form-grid">
          <div className="problem-form-field">
            <label htmlFor="new-problem-category">
              Category
            </label>

            <select
              id="new-problem-category"
              name="category"
              required
              defaultValue=""
              disabled={submitting}
            >
              <option value="" disabled>
                Select Category
              </option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="problem-form-field">
            <label htmlFor="new-problem-region">
              Region
            </label>

            <input
              type="text"
              name="region"
              id="new-problem-region"
              placeholder="Ahmedabad, India"
              maxLength={100}
              disabled={submitting}
            />
          </div>
        </div>

        <div className="problem-form-field">
          <label htmlFor="new-problem-description">
            Problem Description
          </label>

          <textarea
            name="description"
            id="new-problem-description"
            placeholder="Describe the problem in detail..."
            rows={5}
            maxLength={2000}
            disabled={submitting}
            required
          />
        </div>

        {error && (
          <p
            className="problem-form-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {submissionError && (
          <p
            className="problem-form-error"
            role="alert"
          >
            {submissionError}
          </p>
        )}

        {authLoading ? (
          <p
            className="pagination-info"
            role="status"
          >
            Checking your login session...
          </p>
        ) : !canSubmit && (
          <p
            className="problem-form-error"
            role="status"
          >
            Please sign in to submit a problem.
          </p>
        )}

        <p className="pagination-info">
          Your problem will appear publicly after
          admin approval.
        </p>

        <button
          type="submit"
          className="submit-problem-btn"
          disabled={submitDisabled}
          aria-busy={submitting}
        >
          {submitting
            ? "Submitting..."
            : "Submit for Approval"}

          <ArrowUpRight size={17} />
        </button>
      </form>
    </div>
  );
}

// ========================================
// MAIN PROBLEMS CONTENT
// ========================================

function ProblemsContent({
  token,
  authLoading,
  isAuthenticated,
}) {
  // TOP PROBLEMS STATES

  const [topProblems, setTopProblems] =
    useState([]);

  const [topLoading, setTopLoading] =
    useState(true);

  const [topError, setTopError] =
    useState("");

  const [topRetry, setTopRetry] =
    useState(0);

  // ALL PROBLEMS STATES

  const [allProblems, setAllProblems] =
    useState([]);

  const [totalPages, setTotalPages] =
    useState(0);

  const [listLoading, setListLoading] =
    useState(true);

  const [listError, setListError] =
    useState("");

  const [listRetry, setListRetry] =
    useState(0);

  // CATEGORY STATES

  const [categoryCounts, setCategoryCounts] =
    useState({});

  const [totalProblems, setTotalProblems] =
    useState(0);

  const [countsLoading, setCountsLoading] =
    useState(true);

  const [countsError, setCountsError] =
    useState("");

  const [countsRetry, setCountsRetry] =
    useState(0);

  // PERSONALIZED LIKES STATES

  const [likedProblems, setLikedProblems] =
    useState({});

  const [likesLoading, setLikesLoading] =
    useState(true);

  const [likesError, setLikesError] =
    useState("");

  const [likeActionError, setLikeActionError] =
    useState("");

  const [likesRetry, setLikesRetry] =
    useState(0);

  const [pendingLikeId, setPendingLikeId] =
    useState(null);

  // FILTER AND PAGINATION STATES

  const [selectedCategories, setSelectedCategories] =
    useState([]);

  const [currentPage, setCurrentPage] =
    useState(1);

  // UI STATES

  const [expandedProblem, setExpandedProblem] =
    useState(null);

  const [showSubmitForm, setShowSubmitForm] =
    useState(false);

  // SUBMISSION STATES

  const [submitting, setSubmitting] =
    useState(false);

  const [submissionError, setSubmissionError] =
    useState("");

  const [submissionSuccess, setSubmissionSuccess] =
    useState("");

  // ========================================
  // REQUEST AND REAL-TIME REFERENCES
  // ========================================

  const likeLock = useRef(false);
  const submitLock = useRef(false);
  const mountedRef = useRef(false);

  const mutationVersion = useRef(0);

  const refreshTop = useRef(null);
  const refreshList = useRef(null);
  const refreshCounts = useRef(null);
  const refreshLikes = useRef(null);

  // Shared refresh scheduler for SSE and polling.

  const queueRefreshRef = useRef(null);

  // ========================================
  // COMPONENT LIFECYCLE
  // ========================================

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ========================================
  // FETCH TOP 10 PROBLEMS
  // ========================================

  useEffect(() => {
    let active = true;
    let running = false;

    const fetchTop = async (silent = false) => {
      if (!active) return;

      if (
        running ||
        (silent &&
          (likeLock.current || submitLock.current))
      ) {
        return false;
      }

      running = true;

      const version = mutationVersion.current;

      const isCurrent = () =>
        active && version === mutationVersion.current;

      if (!silent) {
        setTopLoading(true);
        setTopError("");
      }

      try {
        const data = await getTopProblems();

        if (!isCurrent()) return;

        const formattedProblems = data.problems.map(
          (problem, index) => ({
            id: problem._id,

            category:
              topCategoryLabels[problem.category] ||
              problem.category,

            number: String(
              problem.rank || index + 1
            ).padStart(2, "0"),

            title: problem.title,
            description: problem.description,
            likesCount: problem.likesCount ?? 0,
            theme: topProblemThemes[index] || "white",
          })
        );

        setTopProblems(formattedProblems);
        setTopError("");

      } catch (error) {
        if (isCurrent() && !silent) {
          setTopError(
            error.message ||
            "Failed to fetch top problems"
          );
        }

      } finally {
        running = false;

        if (active && !silent) {
          setTopLoading(false);
        }
      }
    };

    refreshTop.current = () => fetchTop(true);

    fetchTop();

    return () => {
      active = false;
      refreshTop.current = null;
    };

  }, [topRetry]);

  // ========================================
  // FETCH ALL PROBLEMS
  // ========================================

  useEffect(() => {
    let active = true;
    let running = false;

    const fetchList = async (silent = false) => {
      if (!active) return;

      if (
        running ||
        (silent &&
          (likeLock.current || submitLock.current))
      ) {
        return false;
      }

      running = true;

      const version = mutationVersion.current;

      const isCurrent = () =>
        active && version === mutationVersion.current;

      if (!silent) {
        setListLoading(true);
        setListError("");
      }

      try {
        const data = await getAllProblems(
          currentPage,
          PROBLEMS_PER_PAGE,
          selectedCategories
        );

        if (!isCurrent()) return;

        const lastPage = Math.max(
          1,
          data.totalPages
        );

        // Handle deleted or deactivated problems.

        if (currentPage > lastPage) {
          setAllProblems([]);
          setTotalPages(data.totalPages);
          setListLoading(true);
          setCurrentPage(lastPage);

          return;
        }

        const formattedProblems = data.problems.map(
          (problem) => ({
            id: problem._id,
            title: problem.title,
            description: problem.description,
            category: problem.category,
            region: problem.region || "Not Specified",
            likesCount: problem.likesCount ?? 0,
            createdAt: problem.createdAt,
          })
        );

        setAllProblems(formattedProblems);
        setTotalPages(data.totalPages);

        // Close expanded cards that are no longer public.

        setExpandedProblem((previous) =>
          formattedProblems.some(
            (problem) => problem.id === previous
          )
            ? previous
            : null
        );

        setListError("");

      } catch (error) {
        if (isCurrent() && !silent) {
          setListError(
            error.message ||
            "Failed to fetch problems"
          );

          setAllProblems([]);
        }

      } finally {
        running = false;

        if (active && !silent) {
          setListLoading(false);
        }
      }
    };

    refreshList.current = () => fetchList(true);

    fetchList();

    return () => {
      active = false;
      refreshList.current = null;
    };

  }, [
    currentPage,
    selectedCategories,
    listRetry,
  ]);

  // ========================================
  // FETCH CATEGORY COUNTS
  // ========================================

  useEffect(() => {
    let active = true;
    let running = false;

    const fetchCounts = async (silent = false) => {
      if (!active) return;

      if (running) return false;

      running = true;

      if (!silent) {
        setCountsLoading(true);
        setCountsError("");
      }

      try {
        const data = await getCategoryCounts();

        if (!active) return;

        setCategoryCounts(data.categoryCounts);
        setTotalProblems(data.totalProblems);
        setCountsError("");

      } catch (error) {
        if (active && !silent) {
          setCountsError(
            error.message ||
            "Failed to fetch category counts"
          );
        }

      } finally {
        running = false;

        if (active && !silent) {
          setCountsLoading(false);
        }
      }
    };

    refreshCounts.current = () => fetchCounts(true);

    fetchCounts();

    return () => {
      active = false;
      refreshCounts.current = null;
    };

  }, [countsRetry]);

  // ========================================
  // FETCH CURRENT USER'S LIKED PROBLEMS
  // ========================================

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !token) {
      setLikedProblems({});
      setLikesLoading(false);
      setLikesError("");

      return;
    }

    let active = true;
    let running = false;

    const fetchLikes = async (silent = false) => {
      if (!active) return;

      if (
        running ||
        (silent &&
          (likeLock.current || submitLock.current))
      ) {
        return false;
      }

      running = true;

      const version = mutationVersion.current;

      const isCurrent = () =>
        active && version === mutationVersion.current;

      if (!silent) {
        setLikesLoading(true);
        setLikesError("");
      }

      try {
        const data = await getMyLikedProblems(token);

        if (!isCurrent()) return;

        const nextLikedProblems = Object.fromEntries(
          data.likedProblemIds.map(
            (id) => [id, true]
          )
        );

        setLikedProblems(nextLikedProblems);
        setLikesError("");

      } catch (error) {
        if (isCurrent() && !silent) {
          setLikedProblems({});

          setLikesError(
            error.message ||
            "Failed to load your liked problems"
          );
        }

      } finally {
        running = false;

        if (active && !silent) {
          setLikesLoading(false);
        }
      }
    };

    refreshLikes.current = () => fetchLikes(true);

    fetchLikes();

    return () => {
      active = false;
      refreshLikes.current = null;
    };

  }, [
    token,
    authLoading,
    isAuthenticated,
    likesRetry,
  ]);

  // ========================================
  // REAL-TIME PROBLEM SYNCHRONIZATION
  // SERVER-SENT EVENTS + REFRESH QUEUE
  // ========================================

  useEffect(() => {
    let active = true;

    let refreshing = false;
    let pending = false;

    let refreshTimer = null;
    let eventSource = null;

    let connectionInterrupted = false;

    // ======================================
    // SCHEDULE REFRESH
    // ======================================

    function scheduleRefresh(delay = 0) {
      if (!active) return;

      pending = true;

      // Combine repeated events into one refresh.

      if (
        refreshing ||
        refreshTimer !== null
      ) {
        return;
      }

      refreshTimer = setTimeout(() => {
        refreshTimer = null;

        refreshProblems();

      }, delay);
    }

    // ======================================
    // FETCH UPDATED PROBLEM DATA
    // ======================================

    async function refreshProblems() {
      if (
        !active ||
        refreshing ||
        !pending
      ) {
        return;
      }

      // Avoid interfering with user actions.

      if (
        likeLock.current ||
        submitLock.current
      ) {
        scheduleRefresh(150);

        return;
      }

      refreshing = true;

      pending = false;

      try {
        const results = await Promise.all([
          refreshTop.current?.(),
          refreshList.current?.(),
          refreshCounts.current?.(),
          refreshLikes.current?.(),
        ]);

        // Retry if a request was already running.

        if (results.includes(false)) {
          pending = true;
        }

      } catch (error) {
        console.error(
          "Real-time problem refresh failed:",
          error.message
        );

      } finally {
        refreshing = false;

        // Process any events received during refresh.

        if (active && pending) {
          scheduleRefresh(150);
        }
      }
    }

    // Share the scheduler with the polling fallback.

    queueRefreshRef.current = scheduleRefresh;

    // ======================================
    // HANDLE DATABASE CHANGE EVENT
    // ======================================

    const handleProblemUpdate = () => {
      if (!active) return;

      scheduleRefresh();
    };

    // ======================================
    // CONNECT TO SERVER-SENT EVENTS
    // ======================================

    if (typeof EventSource !== "undefined") {
      try {
        eventSource = new EventSource(
          PROBLEM_EVENTS_URL
        );

        // Connection established or reconnected.

        eventSource.onopen = () => {
          if (!active) return;

          connectionInterrupted = false;

          console.log(
            "Problems real-time connection established"
          );

          // Synchronize missed changes.

          scheduleRefresh();
        };

        // Listen for MongoDB change events.

        eventSource.addEventListener(
          "problems-changed",
          handleProblemUpdate
        );

        // Automatically reconnect on interruption.

        eventSource.onerror = () => {
          if (!active) return;

          if (!connectionInterrupted) {
            console.warn(
              "Problems real-time connection interrupted. Polling fallback remains active."
            );
          }

          connectionInterrupted = true;
        };

      } catch (error) {
        console.warn(
          "Unable to initialize real-time connection:",
          error.message
        );
      }

    } else {
      console.warn(
        "EventSource is unavailable. Using automatic polling."
      );
    }

    // ======================================
    // CLEANUP
    // ======================================

    return () => {
      active = false;

      pending = false;

      queueRefreshRef.current = null;

      if (refreshTimer !== null) {
        clearTimeout(refreshTimer);
      }

      if (eventSource) {
        eventSource.removeEventListener(
          "problems-changed",
          handleProblemUpdate
        );

        eventSource.onopen = null;
        eventSource.onerror = null;

        eventSource.close();
      }
    };

  }, []);

  // ========================================
  // AUTOMATIC REFRESH FALLBACK
  // ========================================

  useAutoRefresh(
    () => {
      if (
        likeLock.current ||
        submitLock.current
      ) {
        return;
      }

      // Use the same queue as SSE.

      queueRefreshRef.current?.();
    },

    AUTO_REFRESH_INTERVAL,

    !authLoading &&
      !submitting &&
      pendingLikeId === null
  );

  // ========================================
  // CATEGORY FILTER HANDLERS
  // ========================================

  const handleCategoryChange = (category) => {
    setSelectedCategories((previous) =>
      previous.includes(category)
        ? previous.filter(
            (item) => item !== category
          )
        : [...previous, category]
    );

    setListLoading(true);
    setCurrentPage(1);
    setExpandedProblem(null);
  };

  const handleClearFilters = () => {
    if (
      selectedCategories.length === 0 &&
      currentPage === 1
    ) {
      return;
    }

    setListLoading(true);
    setSelectedCategories([]);
    setCurrentPage(1);
    setExpandedProblem(null);
  };

  // ========================================
  // PAGINATION HANDLER
  // ========================================

  const startIndex =
    (currentPage - 1) * PROBLEMS_PER_PAGE;

  const handlePageChange = (page) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === currentPage ||
      listLoading
    ) {
      return;
    }

    setListLoading(true);
    setCurrentPage(page);
    setExpandedProblem(null);
  };

  // ========================================
  // EXPAND / COLLAPSE PROBLEM
  // ========================================

  const handleExpand = (problemId) => {
    setExpandedProblem((previous) =>
      previous === problemId
        ? null
        : problemId
    );
  };

  // ========================================
  // RETRY PERSONALIZED LIKES
  // ========================================

  const handleRetryLikes = () => {
    if (likeLock.current) return;

    setLikesLoading(true);

    setLikesError("");

    setLikesRetry(
      (previous) => previous + 1
    );
  };

  // ========================================
  // LIKE / UNLIKE PROBLEM
  // ========================================

  const handleLike = async (problemId) => {
    setLikeActionError("");

    if (authLoading) return;

    if (!isAuthenticated || !token) {
      setLikeActionError(
        "Please sign in to like a problem."
      );

      return;
    }

    if (
      likesLoading ||
      likesError ||
      likeLock.current ||
      submitLock.current
    ) {
      return;
    }

    likeLock.current = true;

    mutationVersion.current += 1;

    setPendingLikeId(problemId);

    try {
      const alreadyLiked = Boolean(
        likedProblems[problemId]
      );

      let data;

      if (alreadyLiked) {
        data = await unlikeProblem(
          problemId,
          token
        );

      } else {
        data = await likeProblem(
          problemId,
          token
        );
      }

      if (!mountedRef.current) return;

      // Update personalized heart status immediately.

      setLikedProblems((previous) => {
        const updatedLikes = {
          ...previous,
        };

        if (data.isLiked) {
          updatedLikes[problemId] = true;

        } else {
          delete updatedLikes[problemId];
        }

        return updatedLikes;
      });

      // Immediately update like count.

      setAllProblems((previous) =>
        previous.map((problem) =>
          problem.id === problemId
            ? {
                ...problem,
                likesCount: data.likesCount,
              }
            : problem
        )
      );

      setTopProblems((previous) =>
        previous.map((problem) =>
          problem.id === problemId
            ? {
                ...problem,
                likesCount: data.likesCount,
              }
            : problem
        )
      );

    } catch (error) {
      if (!mountedRef.current) return;

      setLikeActionError(
        error.message ||
        "Unable to update like. Please try again."
      );

      // Synchronize likes after a failed action.

      setLikesLoading(true);

      setLikesRetry(
        (previous) => previous + 1
      );

    } finally {
      mutationVersion.current += 1;

      likeLock.current = false;

      if (mountedRef.current) {
        setPendingLikeId(null);

        // Silent refresh without loading flicker.

        queueRefreshRef.current?.();
      }
    }
  };

  // ========================================
  // SUBMIT FORM HANDLERS
  // ========================================

  const handleToggleSubmitForm = () => {
    if (submitLock.current) return;

    setSubmissionError("");
    setSubmissionSuccess("");

    setShowSubmitForm(
      (previous) => !previous
    );
  };

  const handleCloseSubmitForm = () => {
    if (submitLock.current) return;

    setSubmissionError("");

    setShowSubmitForm(false);
  };

  // ========================================
  // SUBMIT PROBLEM FOR ADMIN APPROVAL
  // ========================================

  const handleSubmitProblem = async (
    problemData
  ) => {
    if (
      submitLock.current ||
      likeLock.current ||
      authLoading
    ) {
      return;
    }

    if (!isAuthenticated || !token) {
      setSubmissionError(
        "Please sign in to submit a problem."
      );

      return;
    }

    submitLock.current = true;

    mutationVersion.current += 1;

    setSubmitting(true);

    setSubmissionError("");
    setSubmissionSuccess("");

    try {
      const response = await createProblem(
        problemData,
        token
      );

      if (!mountedRef.current) return;

      if (!response.success) {
        throw new Error(
          response.message ||
          "Unable to submit problem"
        );
      }

      // Close form after successful submission.

      setShowSubmitForm(false);

      // Show submission confirmation.

      setSubmissionSuccess(
        "Problem submitted successfully for admin approval. Once approved, your problem will appear automatically."
      );

      // Return to the first page and clear filters.

      handleClearFilters();

    } catch (error) {
      if (!mountedRef.current) return;

      setSubmissionError(
        error.message ||
        "Unable to submit problem. Please try again."
      );

    } finally {
      mutationVersion.current += 1;

      submitLock.current = false;

      if (mountedRef.current) {
        setSubmitting(false);

        queueRefreshRef.current?.();
      }
    }
  };

  // ========================================
  // MAIN PAGE UI
  // ========================================

  return (
    <main className="problems-page">
      <section className="problems-container">

        {/* TOP 10 PROBLEMS HEADING */}

        <div className="problems-heading">
          <div>
            <h1>
              TOP 10 <span>PROBLEMS</span>
            </h1>

            <p>
              Real-world challenges waiting for innovative
              solutions. Discover problems and find
              opportunities to build something meaningful.
            </p>
          </div>
        </div>

        {/* TOP 10 BENTO GRID */}

        {topLoading ? (
          <div
            className="no-problems"
            role="status"
          >
            <h3>Loading top problems...</h3>

            <p>
              Please wait while we fetch opportunities.
            </p>
          </div>

        ) : topError ? (
          <div
            className="no-problems"
            role="alert"
          >
            <h3>Unable to load top problems.</h3>

            <p>{topError}</p>

            <button
              type="button"
              onClick={() =>
                setTopRetry(
                  (previous) => previous + 1
                )
              }
            >
              Retry
            </button>
          </div>

        ) : topProblems.length === 0 ? (
          <div className="no-problems">
            <h3>No problems available yet.</h3>

            <p>
              Approved opportunities will appear here.
            </p>
          </div>

        ) : (
          <div className="problems-grid">
            {topProblems.map((problem) => (
              <TopProblemCard
                key={problem.id}
                problem={problem}
              />
            ))}
          </div>
        )}

        {/* ALL PROBLEMS SECTION */}

        <section className="all-problems-section">
          <div className="all-problems">
            <h2>ALL PROBLEMS</h2>

            <button
              type="button"
              className="submit-problem-btn"
              onClick={handleToggleSubmitForm}
              disabled={submitting}
              aria-expanded={showSubmitForm}
            >
              {showSubmitForm ? (
                <X size={16} />
              ) : (
                <Plus size={16} />
              )}

              {showSubmitForm
                ? "Close Form"
                : "Submit a Problem"}
            </button>
          </div>

          {/* SUBMISSION CONFIRMATION */}

          {submissionSuccess && (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "15px",
                padding: "18px 20px",
                marginBottom: "20px",
                background: "#edf9db",
                color: "#476b21",
                border: "1px solid #c9e5a5",
                borderRadius: "10px",
              }}
            >
              <div>
                <strong>
                  Submission Received
                </strong>

                <p
                  style={{
                    marginTop: "5px",
                    fontSize: "13px",
                    lineHeight: "1.6",
                  }}
                >
                  {submissionSuccess}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSubmissionSuccess("")
                }
                aria-label="Dismiss confirmation"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                <X size={20} />
              </button>
            </div>
          )}

          {/* SUBMIT PROBLEM FORM */}

          {showSubmitForm && (
            <SubmitProblemForm
              onSubmit={handleSubmitProblem}
              onClose={handleCloseSubmitForm}
              submitting={submitting}
              authLoading={authLoading}
              canSubmit={
                isAuthenticated && Boolean(token)
              }
              submissionError={submissionError}
            />
          )}

          <div className="all-problems-layout">

            {/* CATEGORY FILTERS */}

            <ProblemFilters
              categoryCounts={categoryCounts}
              countsLoading={countsLoading}
              countsError={countsError}
              onRetry={() =>
                setCountsRetry(
                  (previous) => previous + 1
                )
              }
              selectedCategories={selectedCategories}
              onCategoryChange={handleCategoryChange}
              onClearFilters={handleClearFilters}
            />

            {/* RIGHT SIDE PROBLEM LIST */}

            <div className="list-problem">

              {isAuthenticated && likesLoading && (
                <p
                  className="pagination-info"
                  role="status"
                >
                  Loading your liked problems...
                </p>
              )}

              {likesError && (
                <div
                  className="problem-form-error"
                  role="alert"
                >
                  <p>{likesError}</p>

                  <button
                    type="button"
                    className="clear-filters"
                    onClick={handleRetryLikes}
                  >
                    Retry
                  </button>
                </div>
              )}

              {likeActionError && (
                <div
                  className="problem-form-error"
                  role="alert"
                >
                  <p>{likeActionError}</p>

                  <button
                    type="button"
                    className="clear-filters"
                    onClick={() =>
                      setLikeActionError("")
                    }
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="problem-list-items">

                {listLoading ? (
                  <div
                    className="no-problems"
                    role="status"
                  >
                    <h3>Loading problems...</h3>

                    <p>
                      Fetching real-world challenges.
                    </p>
                  </div>

                ) : listError ? (
                  <div
                    className="no-problems"
                    role="alert"
                  >
                    <h3>Unable to load problems.</h3>

                    <p>{listError}</p>

                    <button
                      type="button"
                      onClick={() =>
                        setListRetry(
                          (previous) => previous + 1
                        )
                      }
                    >
                      Retry
                    </button>
                  </div>

                ) : allProblems.length > 0 ? (
                  allProblems.map(
                    (problem, index) => (
                      <ProblemListCard
                        key={problem.id}
                        problem={problem}
                        index={startIndex + index + 1}
                        liked={
                          isAuthenticated &&
                          Boolean(
                            likedProblems[problem.id]
                          )
                        }
                        expanded={
                          expandedProblem === problem.id
                        }
                        onLike={() =>
                          handleLike(problem.id)
                        }
                        onExpand={() =>
                          handleExpand(problem.id)
                        }
                        isAuthenticated={isAuthenticated}
                        likePending={
                          pendingLikeId === problem.id
                        }
                        likeDisabled={
                          authLoading ||
                          submitting ||
                          pendingLikeId !== null ||
                          (
                            isAuthenticated &&
                            (
                              likesLoading ||
                              Boolean(likesError)
                            )
                          )
                        }
                      />
                    )
                  )

                ) : (
                  <div className="no-problems">
                    <h3>No problems found.</h3>

                    <p>
                      {selectedCategories.length > 0
                        ? "Try selecting a different category."
                        : "Approved problems will appear here."}
                    </p>

                    {selectedCategories.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearFilters}
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* PAGINATION */}

              {!listLoading &&
                !listError &&
                allProblems.length > 0 && (
                  <ProblemsPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    loading={listLoading}
                  />
                )}
            </div>
          </div>
        </section>

        {/* PAGE FOOTER */}

        <div className="problems-footer">
          <span>
            BHARAT STARTUP / PROBLEM DIRECTORY
          </span>

          <span>
            {countsLoading || countsError
              ? "--"
              : totalProblems}

            {" "}CHALLENGES. ENDLESS POSSIBILITIES.
          </span>
        </div>
      </section>
    </main>
  );
}

// ========================================
// MAIN PROBLEMS PAGE
// ========================================

function Problems() {
  const {
    token,
    loading: authLoading,
    isAuthenticated,
  } = useAuth();

  return (
    <>
      <ProblemsContent
        key={token || "guest"}
        token={token}
        authLoading={authLoading}
        isAuthenticated={isAuthenticated}
      />

      <Footer />
    </>
  );
}

export default Problems;
