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

import "../Styles/Problems.css";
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

// TOP PROBLEM CARD THEMES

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

// BACKEND CATEGORY LABELS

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

const PROBLEMS_PER_PAGE = 8;

// ========================================
// TOP PROBLEM CARD WITH FLIPPING MODAL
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

    const rect = event.currentTarget.getBoundingClientRect();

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

      {/* ORIGINAL CARD HEADER */}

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

      {/* ORIGINAL CARD CONTENT */}

      <div className="problem-card-content">
        <span className="problem-index">
          #{problem.number} / STARTUP OPPORTUNITY
        </span>

        <h2>{problem.title}</h2>

        <p>{problem.description}</p>
      </div>

      {/* CLICKABLE CARD */}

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

        {/* 3D FLIPPING CONTAINER */}

        <div className="problem-popup-flip">

          {/* BACK SIDE OF CARD */}

          <div
            className="problem-popup-back"
            aria-hidden="true"
          >
            <span>{problem.number}</span>
          </div>

          {/* FRONT SIDE OF CARD */}

          <div className="problem-popup-card">

            {/* CLOSE BUTTON */}

            <button
              type="button"
              className="problem-popup-close"
              onClick={closeProblem}
              aria-label="Close problem details"
            >
              <X size={20} />
            </button>

            {/* BACKGROUND NUMBER */}

            <span
              className="problem-popup-number"
              aria-hidden="true"
            >
              {problem.number}
            </span>

            {/* CATEGORY */}

            <div className="problem-popup-header">
              <span className="problem-popup-category">
                {problem.category}
              </span>
            </div>

            {/* EXISTING PROBLEM INFORMATION */}

            <div className="problem-popup-content">

              <span className="problem-popup-index">
                #{problem.number} / STARTUP OPPORTUNITY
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
                checked={selectedCategories.includes(category)}
                onChange={() => onCategoryChange(category)}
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
// PROBLEM LIST CARD COMPONENT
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

            <span>
              {problem.likesCount ?? 0}
            </span>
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
      length: Math.max(0, lastPage - firstPage + 1),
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
          onClick={() => onPageChange(currentPage - 1)}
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
            className={currentPage === page ? "active" : ""}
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
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages || loading}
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

    const formData = new FormData(event.currentTarget);

    const title = formData.get("title").trim();
    const description = formData.get("description").trim();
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
                <option key={category} value={category}>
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
          <p className="problem-form-error" role="alert">
            {error}
          </p>
        )}

        {submissionError && (
          <p className="problem-form-error" role="alert">
            {submissionError}
          </p>
        )}

        {authLoading ? (
          <p className="pagination-info" role="status">
            Checking your login session...
          </p>
        ) : !canSubmit && (
          <p className="problem-form-error" role="status">
            Please sign in to submit a problem.
          </p>
        )}

        <button
          type="submit"
          className="submit-problem-btn"
          disabled={submitDisabled}
          aria-busy={submitting}
        >
          {submitting
            ? "Submitting..."
            : "Submit Problem"}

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

  // TOP 10 PROBLEMS STATES

  const [topProblems, setTopProblems] = useState([]);
  const [topLoading, setTopLoading] = useState(true);
  const [topError, setTopError] = useState("");
  const [topRetry, setTopRetry] = useState(0);

  // ALL PROBLEMS STATES

  const [allProblems, setAllProblems] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [listRetry, setListRetry] = useState(0);

  // CATEGORY COUNT STATES

  const [categoryCounts, setCategoryCounts] = useState({});
  const [totalProblems, setTotalProblems] = useState(0);
  const [countsLoading, setCountsLoading] = useState(true);
  const [countsError, setCountsError] = useState("");
  const [countsRetry, setCountsRetry] = useState(0);

  // PERSONALIZED LIKES STATES

  const [likedProblems, setLikedProblems] = useState({});
  const [likesLoading, setLikesLoading] = useState(true);
  const [likesError, setLikesError] = useState("");
  const [likeActionError, setLikeActionError] = useState("");
  const [likesRetry, setLikesRetry] = useState(0);
  const [pendingLikeId, setPendingLikeId] = useState(null);

  const likeLock = useRef(false);
  const mountedRef = useRef(false);

  // FILTERING AND PAGINATION

  const [selectedCategories, setSelectedCategories] =
    useState([]);

  const [currentPage, setCurrentPage] = useState(1);

  // UI STATES

  const [expandedProblem, setExpandedProblem] = useState(null);
  const [showSubmitForm, setShowSubmitForm] = useState(false);

  // SUBMISSION STATES

  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [submissionSuccess, setSubmissionSuccess] = useState("");

  const submitLock = useRef(false);

  // COMPONENT LIFECYCLE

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

    const fetchTopProblems = async () => {
      try {
        setTopLoading(true);
        setTopError("");

        const data = await getTopProblems();

        const formattedProblems = data.problems.map(
          (problem, index) => ({
            id: problem._id,

            category:
              topCategoryLabels[problem.category] ||
              problem.category,

            number: String(problem.rank).padStart(2, "0"),

            title: problem.title,

            description: problem.description,

            likesCount: problem.likesCount ?? 0,

            theme: topProblemThemes[index] || "white",
          })
        );

        if (active) {
          setTopProblems(formattedProblems);
        }
      } catch (error) {
        if (active) {
          setTopError(
            error.message || "Failed to fetch top problems"
          );
        }
      } finally {
        if (active) {
          setTopLoading(false);
        }
      }
    };

    fetchTopProblems();

    return () => {
      active = false;
    };
  }, [topRetry]);

  // ========================================
  // FETCH ALL PROBLEMS
  // ========================================

  useEffect(() => {
    let active = true;

    const fetchAllProblems = async () => {
      try {
        setListLoading(true);
        setListError("");

        const data = await getAllProblems(
          currentPage,
          PROBLEMS_PER_PAGE,
          selectedCategories
        );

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

        if (!active) return;

        const lastAvailablePage = Math.max(
          1,
          data.totalPages
        );

        if (currentPage > lastAvailablePage) {
          setAllProblems([]);
          setTotalPages(data.totalPages);
          setCurrentPage(lastAvailablePage);
          return;
        }

        setAllProblems(formattedProblems);
        setTotalPages(data.totalPages);

      } catch (error) {
        if (active) {
          setListError(
            error.message || "Failed to fetch problems"
          );

          setAllProblems([]);
        }
      } finally {
        if (active) {
          setListLoading(false);
        }
      }
    };

    fetchAllProblems();

    return () => {
      active = false;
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

    const fetchCategoryCounts = async () => {
      try {
        setCountsLoading(true);
        setCountsError("");

        const data = await getCategoryCounts();

        if (active) {
          setCategoryCounts(data.categoryCounts);
          setTotalProblems(data.totalProblems);
        }
      } catch (error) {
        if (active) {
          setCountsError(
            error.message || "Failed to fetch category counts"
          );
        }
      } finally {
        if (active) {
          setCountsLoading(false);
        }
      }
    };

    fetchCategoryCounts();

    return () => {
      active = false;
    };
  }, [countsRetry]);

  // ========================================
  // FETCH USER'S LIKED PROBLEMS
  // ========================================

  useEffect(() => {
    let active = true;

    if (authLoading) return;

    if (!isAuthenticated || !token) {
      setLikedProblems({});
      setLikesLoading(false);
      setLikesError("");
      return;
    }

    const fetchMyLikedProblems = async () => {
      try {
        setLikesLoading(true);
        setLikesError("");

        const data = await getMyLikedProblems(token);

        const formattedLikes = {};

        data.likedProblemIds.forEach((problemId) => {
          formattedLikes[problemId] = true;
        });

        if (active) {
          setLikedProblems(formattedLikes);
        }
      } catch (error) {
        if (active) {
          setLikedProblems({});

          setLikesError(
            error.message || "Failed to load your liked problems"
          );
        }
      } finally {
        if (active) {
          setLikesLoading(false);
        }
      }
    };

    fetchMyLikedProblems();

    return () => {
      active = false;
    };
  }, [
    token,
    authLoading,
    isAuthenticated,
    likesRetry,
  ]);

  // ========================================
  // FILTER HANDLERS
  // ========================================

  const handleCategoryChange = (category) => {
    setSelectedCategories((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category]
    );

    setListLoading(true);
    setCurrentPage(1);
    setExpandedProblem(null);
  };

  const handleClearFilters = () => {
    setListLoading(true);
    setSelectedCategories([]);
    setCurrentPage(1);
    setExpandedProblem(null);
  };

  // PAGINATION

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

  // EXPAND / COLLAPSE PROBLEM

  const handleExpand = (problemId) => {
    setExpandedProblem((previous) =>
      previous === problemId ? null : problemId
    );
  };

  // REFRESH PERSONALIZED LIKES

  const handleRetryLikes = () => {
    if (likeLock.current) return;

    setLikesLoading(true);
    setLikesError("");
    setLikesRetry((previous) => previous + 1);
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

    if (likesLoading || likesError) return;

    if (likeLock.current) return;

    likeLock.current = true;

    setPendingLikeId(problemId);

    try {
      const alreadyLiked = Boolean(
        likedProblems[problemId]
      );

      let data;

      if (alreadyLiked) {
        data = await unlikeProblem(problemId, token);
      } else {
        data = await likeProblem(problemId, token);
      }

      if (!mountedRef.current) return;

      setLikedProblems((previous) => {
        const updatedLikes = { ...previous };

        if (data.isLiked) {
          updatedLikes[problemId] = true;
        } else {
          delete updatedLikes[problemId];
        }

        return updatedLikes;
      });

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

      setTopRetry((previous) => previous + 1);
      setListRetry((previous) => previous + 1);

    } catch (error) {
      if (!mountedRef.current) return;

      setLikeActionError(
        error.message ||
          "Unable to update like. Please try again."
      );

      setLikesLoading(true);

      setLikesRetry((previous) => previous + 1);
      setListRetry((previous) => previous + 1);
      setTopRetry((previous) => previous + 1);

    } finally {
      likeLock.current = false;

      if (mountedRef.current) {
        setPendingLikeId(null);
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

    setShowSubmitForm((previous) => !previous);
  };

  const handleCloseSubmitForm = () => {
    if (submitLock.current) return;

    setSubmissionError("");
    setShowSubmitForm(false);
  };

  // ========================================
  // SUBMIT PROBLEM API
  // ========================================

  const handleSubmitProblem = async (problemData) => {
    if (submitLock.current || authLoading) return;

    if (!isAuthenticated || !token) {
      setSubmissionError(
        "Please sign in to submit a problem."
      );
      return;
    }

    submitLock.current = true;

    setSubmitting(true);
    setSubmissionError("");
    setSubmissionSuccess("");

    try {
      await createProblem(problemData, token);

      if (!mountedRef.current) return;

      setShowSubmitForm(false);

      setSubmissionSuccess(
        "Problem submitted successfully!"
      );

      handleClearFilters();

      setTopRetry((previous) => previous + 1);
      setListRetry((previous) => previous + 1);
      setCountsRetry((previous) => previous + 1);

    } catch (error) {
      if (!mountedRef.current) return;

      setSubmissionError(
        error.message ||
          "Unable to submit problem. Please try again."
      );

      setTopRetry((previous) => previous + 1);
      setListRetry((previous) => previous + 1);
      setCountsRetry((previous) => previous + 1);

    } finally {
      submitLock.current = false;

      if (mountedRef.current) {
        setSubmitting(false);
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

          <div className="problems-count">

            <strong>
              {topLoading || topError
                ? "--"
                : topProblems.length}
            </strong>

            <span>OPPORTUNITIES</span>

          </div>

        </div>

        {/* TOP 10 BENTO GRID */}

        {topLoading ? (

          <div className="no-problems" role="status">

            <h3>Loading top problems...</h3>

            <p>
              Please wait while we fetch opportunities.
            </p>

          </div>

        ) : topError ? (

          <div className="no-problems" role="alert">

            <h3>Unable to load top problems.</h3>

            <p>{topError}</p>

            <button
              type="button"
              onClick={() =>
                setTopRetry((previous) => previous + 1)
              }
            >
              Retry
            </button>

          </div>

        ) : topProblems.length === 0 ? (

          <div className="no-problems">

            <h3>No problems available yet.</h3>

            <p>New opportunities will appear here.</p>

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

        {/* ========================================
            ALL PROBLEMS SECTION
        ======================================== */}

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

          {submissionSuccess && (
            <p
              role="status"
              className="pagination-info"
              style={{
                color: "#527d23",
                marginBottom: 16,
              }}
            >
              {submissionSuccess}
            </p>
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
                setCountsRetry((previous) => previous + 1)
              }
              selectedCategories={selectedCategories}
              onCategoryChange={handleCategoryChange}
              onClearFilters={handleClearFilters}
            />

            {/* RIGHT SIDE PROBLEMS LIST */}

            <div className="list-problem">

              {isAuthenticated && likesLoading && (
                <p className="pagination-info" role="status">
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
                    onClick={() => setLikeActionError("")}
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="problem-list-items">

                {listLoading ? (

                  <div className="no-problems" role="status">

                    <h3>Loading problems...</h3>

                    <p>Fetching real-world challenges.</p>

                  </div>

                ) : listError ? (

                  <div className="no-problems" role="alert">

                    <h3>Unable to load problems.</h3>

                    <p>{listError}</p>

                    <button
                      type="button"
                      onClick={() =>
                        setListRetry((previous) => previous + 1)
                      }
                    >
                      Retry
                    </button>

                  </div>

                ) : allProblems.length > 0 ? (

                  allProblems.map((problem, index) => (
                    <ProblemListCard
                      key={problem.id}
                      problem={problem}
                      index={startIndex + index + 1}
                      liked={
                        isAuthenticated &&
                        Boolean(likedProblems[problem.id])
                      }
                      expanded={
                        expandedProblem === problem.id
                      }
                      onLike={() => handleLike(problem.id)}
                      onExpand={() => handleExpand(problem.id)}
                      isAuthenticated={isAuthenticated}
                      likePending={
                        pendingLikeId === problem.id
                      }
                      likeDisabled={
                        authLoading ||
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
                  ))

                ) : (

                  <div className="no-problems">

                    <h3>No problems found.</h3>

                    <p>
                      {selectedCategories.length > 0
                        ? "Try selecting a different category."
                        : "New problems will appear here."}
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