
import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowLeft,
    ArrowRight,
    Search,
    SlidersHorizontal,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

// ========================================
// COMPONENTS AND CONTEXT
// ========================================

import { useAuth } from "../Context/AuthContext.jsx";

import Footer from "../Components/Footer.jsx";

import PREditorialSidebar from "../Components/PREditorialSidebar.jsx";

// ========================================
// DATA AND API SERVICES
// ========================================

import { pageContent } from "../data/prReleases.js";

import {
    getAllPublishedBlogs,
} from "../Services/blogService.js";

// ========================================
// STYLES
// ========================================

import "../Styles/PRHub.css";

// ========================================
// PAGE CONFIGURATION
// ========================================

const CARDS_PER_PAGE = 20;

// Background refresh interval.

const BLOG_REFRESH_INTERVAL = 5000;

// Maximum duration of a complete fetch.

const BLOG_REQUEST_TIMEOUT = 30000;

// ========================================
// FALLBACK IMAGE
// ========================================

const FALLBACK_IMAGE =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg"
            width="1200"
            height="800"
            viewBox="0 0 1200 800">

            <rect
                width="1200"
                height="800"
                fill="#171717"
            />

            <circle
                cx="1100"
                cy="100"
                r="240"
                fill="#b7ff55"
                opacity="0.12"
            />

            <text
                x="600"
                y="380"
                text-anchor="middle"
                font-family="Arial"
                font-size="65"
                font-weight="bold"
                fill="#b7ff55"
            >
                PR HUB.
            </text>

            <text
                x="600"
                y="440"
                text-anchor="middle"
                font-family="Arial"
                font-size="24"
                fill="#ffffff"
            >
                BIZZCONNECT EDITORIAL
            </text>

        </svg>
    `);

// ========================================
// IMAGE ERROR HANDLING
// ========================================

function handleImageError(event) {

    const image = event.currentTarget;

    if (
        image.getAttribute("src") !==
        FALLBACK_IMAGE
    ) {

        image.src = FALLBACK_IMAGE;

    }

}

// ========================================
// EDITORIAL TICKER
// ========================================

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

// ========================================
// NORMALIZE BLOG DATA
// ========================================

function normalizeBlog(blog) {

    return {

        id: blog._id,

        slug: blog.slug,

        title:
            blog.title ||
            "Untitled Article",

        company:
            blog.author?.companyName ||
            blog.author?.name ||
            "Bizzconnect",

        category:
            blog.category || "General",

        description:
            blog.shortDescription || "",

        image:
            blog.coverImage ||
            FALLBACK_IMAGE,

        imageAlt:
            blog.coverImageAlt ||
            blog.title ||
            "Article cover",

        date:
            blog.publishedAt ||
            blog.createdAt ||
            "",

        featured:
            Boolean(blog.isFeatured),

        readTime:
            `${blog.readingTime || 1} min read`,

        author:
            blog.author || {},

        tags:
            Array.isArray(blog.tags)
                ? blog.tags
                : [],

    };

}

// ========================================
// BENTO GRID CONFIGURATION
// ========================================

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

        const remaining =
            count - sizes.length;

        const pattern =
            ROW_PATTERNS[
                row % ROW_PATTERNS.length
            ];

        if (remaining >= pattern.length) {

            sizes.push(...pattern);

        } else if (remaining === 1) {

            sizes.push("full");

        } else if (remaining === 2) {

            sizes.push("wide", "wide");

        } else {

            sizes.push(
                "wide",
                "narrow",
                "narrow"
            );

        }

        row++;

    }

    return sizes;

}

// ========================================
// PAGINATION HELPERS
// ========================================

function getPageList(current, total) {

    if (total <= 7) {

        return Array.from(

            { length: total },

            (_, index) => index + 1

        );

    }

    const pages = [1];

    const start =
        Math.max(2, current - 1);

    const end =
        Math.min(total - 1, current + 1);

    if (start > 2) {

        pages.push("...");

    }

    for (
        let page = start;
        page <= end;
        page++
    ) {

        pages.push(page);

    }

    if (end < total - 1) {

        pages.push("...");

    }

    pages.push(total);

    return pages;

}

// ========================================
// DATE HELPERS
// ========================================

function formatDate(value) {

    if (!value) return "";

    const date = new Date(value);

    if (
        Number.isNaN(date.getTime())
    ) {

        return "";

    }

    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",

            month: "short",

            year: "numeric",
        }
    );

}

const getTimestamp = (date) =>

    new Date(date).getTime() || 0;

// ========================================
// PR HUB PAGE
// ========================================

function PRHub() {

    const navigate = useNavigate();

    // ========================================
    // AUTHENTICATION
    // ========================================

    const {

        loading: authLoading,

        isAuthenticated,

        isBusinessOwner,

    } = useAuth();

    const canPublish =

        !authLoading &&

        isAuthenticated &&

        isBusinessOwner;

    // ========================================
    // API STATES
    // ========================================

    const [releases, setReleases] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [retryCount, setRetryCount] =
        useState(0);

    // ========================================
    // FILTER STATES
    // ========================================

    const [activeCategory, setActiveCategory] =
        useState("All");

    const [searchTerm, setSearchTerm] =
        useState("");

    const [sortOrder, setSortOrder] =
        useState("latest");

    const [selectedPage, setCurrentPage] =
        useState(1);

    // ========================================
    // REFS
    // ========================================

    const releasesRef = useRef(null);

    const previousPage = useRef(1);

    // ========================================
    // FETCH BLOGS WITH AUTOMATIC REFRESH
    // ========================================

    useEffect(() => {

        let disposed = false;

        let refreshTimer = null;

        let requestTimeout = null;

        let activeController = null;

        let requestInProgress = false;

        let hasLoaded = false;

        // Show loading only on first fetch
        // or when the user manually retries.

        setLoading(true);

        setError("");

        // ====================================
        // CLEAR SCHEDULED REFRESH
        // ====================================

        const clearRefreshTimer = () => {

            if (refreshTimer !== null) {

                window.clearTimeout(
                    refreshTimer
                );

                refreshTimer = null;

            }

        };

        // ====================================
        // SCHEDULE NEXT BACKGROUND FETCH
        // ====================================

        const scheduleRefresh = () => {

            clearRefreshTimer();

            // Do not poll when unmounted
            // or when the browser tab is hidden.

            if (
                disposed ||
                document.visibilityState !== "visible"
            ) {

                return;

            }

            refreshTimer = window.setTimeout(

                fetchBlogs,

                BLOG_REFRESH_INTERVAL

            );

        };

        // ====================================
        // FETCH LATEST ARTICLES
        // ====================================

        async function fetchBlogs() {

            if (
                disposed ||
                requestInProgress
            ) {

                return;

            }

            clearRefreshTimer();

            requestInProgress = true;

            const controller =
                new AbortController();

            activeController = controller;

            let timedOut = false;

            // Prevent an indefinitely pending
            // network request.

            requestTimeout = window.setTimeout(

                () => {

                    timedOut = true;

                    controller.abort();

                },

                BLOG_REQUEST_TIMEOUT

            );

            try {

                const blogs =
                    await getAllPublishedBlogs(
                        controller.signal
                    );

                if (
                    disposed ||
                    controller.signal.aborted
                ) {

                    return;

                }

                const normalizedBlogs = blogs

                    .map(normalizeBlog)

                    .sort(

                        (a, b) =>

                            getTimestamp(b.date) -
                            getTimestamp(a.date)

                    );

                // =================================
                // UPDATE ONLY WHEN DATA CHANGES
                // =================================

                setReleases((previous) => {

                    const previousData =
                        JSON.stringify(previous);

                    const latestData =
                        JSON.stringify(normalizedBlogs);

                    if (
                        previousData === latestData
                    ) {

                        return previous;

                    }

                    return normalizedBlogs;

                });

                hasLoaded = true;

                setError("");

                // Do not reset current page,
                // search, category or sorting.

            } catch (fetchError) {

                if (disposed) {

                    return;

                }

                if (
                    controller.signal.aborted &&
                    !timedOut
                ) {

                    return;

                }

                const message = timedOut

                    ? "Blog server request timed out."

                    : fetchError.message ||
                      "Unable to load articles.";

                // =================================
                // INITIAL LOADING ERROR
                // =================================

                if (!hasLoaded) {

                    setError(message);

                } else {

                    // Preserve previously loaded
                    // articles when a background
                    // request temporarily fails.

                    console.warn(
                        "PR Hub background refresh:",
                        message
                    );

                }

            } finally {

                window.clearTimeout(
                    requestTimeout
                );

                requestTimeout = null;

                activeController = null;

                requestInProgress = false;

                if (!disposed) {

                    // Never show a loading spinner
                    // during background refresh.

                    setLoading(false);

                    scheduleRefresh();

                }

            }

        }

        // ====================================
        // REFRESH WHEN BROWSER TAB IS ACTIVE
        // ====================================

        const refreshOnFocus = () => {

            if (
                disposed ||
                document.visibilityState !== "visible"
            ) {

                return;

            }

            fetchBlogs();

        };

        // ====================================
        // BROWSER VISIBILITY HANDLING
        // ====================================

        const handleVisibilityChange = () => {

            if (
                document.visibilityState === "visible"
            ) {

                refreshOnFocus();

            } else {

                // Pause scheduled background
                // requests while tab is hidden.

                clearRefreshTimer();

            }

        };

        // Initial API request.

        fetchBlogs();

        // Refresh immediately when returning
        // to the browser tab.

        window.addEventListener(

            "focus",

            refreshOnFocus

        );

        document.addEventListener(

            "visibilitychange",

            handleVisibilityChange

        );

        // ====================================
        // CLEANUP ON PAGE UNMOUNT
        // ====================================

        return () => {

            disposed = true;

            clearRefreshTimer();

            if (requestTimeout !== null) {

                window.clearTimeout(
                    requestTimeout
                );

            }

            activeController?.abort();

            window.removeEventListener(

                "focus",

                refreshOnFocus

            );

            document.removeEventListener(

                "visibilitychange",

                handleVisibilityChange

            );

        };

    }, [retryCount]);

    // ========================================
    // FEATURED ARTICLE
    // ========================================

    const featured =

        releases.find(
            (release) => release.featured
        ) ||

        releases[0] ||

        null;

    // ========================================
    // ARTICLE CATEGORIES
    // ========================================

    const categories = useMemo(() => {

        const availableCategories = new Set(

            releases

                .map(
                    (release) =>
                        release.category
                )

                .filter(

                    (category) =>

                        category &&
                        category !== "All"

                )

        );

        // Preserve the selected category
        // even when its last article is removed.

        if (activeCategory !== "All") {

            availableCategories.add(
                activeCategory
            );

        }

        return [

            "All",

            ...availableCategories,

        ];

    }, [releases, activeCategory]);

    // ========================================
    // FILTER AND SORT ARTICLES
    // ========================================

    const filteredReleases = useMemo(() => {

        const search =
            searchTerm.trim().toLowerCase();

        return releases

            .filter((release) => {

                const matchesCategory =

                    activeCategory === "All" ||

                    release.category ===
                        activeCategory;

                const searchableText = [

                    release.company,

                    release.category,

                    release.title,

                    release.description,

                    release.author?.name,

                    ...release.tags,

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

                    ? getTimestamp(b.date) -
                      getTimestamp(a.date)

                    : getTimestamp(a.date) -
                      getTimestamp(b.date)

            );

    }, [

        releases,

        activeCategory,

        searchTerm,

        sortOrder,

    ]);

    // ========================================
    // PAGINATION DATA
    // ========================================

    const totalPages = Math.ceil(

        filteredReleases.length /
        CARDS_PER_PAGE

    );

    // Keep the current page valid if
    // articles are deleted or unpublished.

    const currentPage = Math.min(

        selectedPage,

        Math.max(1, totalPages)

    );

    const isFirstPage =
        currentPage === 1;

    useEffect(() => {

        if (selectedPage !== currentPage) {

            setCurrentPage(currentPage);

        }

    }, [selectedPage, currentPage]);

    const displayedReleases =
        filteredReleases.slice(

            (currentPage - 1) *
                CARDS_PER_PAGE,

            currentPage *
                CARDS_PER_PAGE

        );

    const cardSizes =
        getCardSizes(
            displayedReleases.length
        );

    const pageList =
        getPageList(
            currentPage,
            totalPages
        );

    const rangeStart =

        filteredReleases.length

            ? (currentPage - 1) *
              CARDS_PER_PAGE + 1

            : 0;

    const rangeEnd =

        displayedReleases.length

            ? rangeStart +
              displayedReleases.length - 1

            : 0;

    // ========================================
    // INITIAL PAGE SCROLL
    // ========================================

    useEffect(() => {

        window.scrollTo({

            top: 0,

            left: 0,

            behavior: "instant",

        });

    }, []);

    // ========================================
    // PAGINATION SCROLL
    // ========================================

    useEffect(() => {

        if (
            previousPage.current === currentPage
        ) {

            return;

        }

        previousPage.current = currentPage;

        const reducedMotion =
            window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches;

        releasesRef.current?.scrollIntoView({

            behavior:
                reducedMotion
                    ? "instant"
                    : "smooth",

            block: "start",

        });

    }, [currentPage]);

    // ========================================
    // NAVIGATION
    // ========================================

    const handleReleasePress = () => {

        navigate("/pr-hub/publish");

    };

    const handleReadRelease = (release) => {

        if (!release?.slug) {

            return;

        }

        navigate(

            `/pr-hub/${encodeURIComponent(
                release.slug
            )}`

        );

    };

    // ========================================
    // PAGINATION ACTION
    // ========================================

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

    // ========================================
    // FILTER ACTIONS
    // ========================================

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

    const retryLoading = () => {

        // Retry without clearing current filters.

        setRetryCount(
            (previous) => previous + 1
        );

    };

    // ========================================
    // PAGE UI
    // ========================================

    return (

        <>

            {/* COMPLETE PAGE ENTRANCE TRANSITION */}

            <main
                id="top"

                className={`pr-page page-content-enter ${
                    isFirstPage
                        ? ""
                        : "pr-page--list"
                }`}
            >

                {/* =============================
                    EDITORIAL HEADER
                ============================= */}

                {isFirstPage && (

                    <header className="pr-top-header">

                        <div className="pr-editorial-heading">

                            <div className="pr-editorial-label">

                                <span className="pr-editorial-dot" />

                                THE BIZZCONNECT EDITORIAL

                            </div>

                            <h2>

                                Stories that <em>matter.</em>

                            </h2>

                            <p>

                                Perspectives, insights and
                                stories shaping the world.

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

                {/* =============================
                    FEATURED ARTICLE AND SIDEBAR
                ============================= */}

                {isFirstPage && (

                    <>

                        {!loading &&
                            !error &&
                            featured && (

                            <section className="pr-lead">

                                <article className="pr-lead-banner">

                                    <img

                                        className="pr-lead-image"

                                        src={featured.image}

                                        alt={featured.imageAlt}

                                        onError={handleImageError}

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

                                                {featured.readTime}
                                                {" · "}
                                                {featured.category}

                                            </span>

                                        </div>

                                        <h1>

                                            {featured.title}

                                        </h1>

                                        {featured.description && (

                                            <p>

                                                {featured.description}

                                            </p>

                                        )}

                                        <button

                                            type="button"

                                            className="pr-lead-link"

                                            onClick={() =>
                                                handleReadRelease(
                                                    featured
                                                )
                                            }

                                            disabled={!featured.slug}

                                        >

                                            Read the full release

                                            <ArrowRight size={16} />

                                        </button>

                                    </div>

                                </article>

                                <PREditorialSidebar />

                            </section>

                        )}

                        {/* =====================
                            EDITORIAL TICKER
                        ===================== */}

                        <div className="pr-editorial-divider">

                            <div className="pr-ticker">

                                <div className="pr-ticker-track">

                                    {[0, 1].map((copy) => (

                                        <div

                                            className="pr-ticker-group"

                                            key={copy}

                                            aria-hidden={
                                                copy === 1
                                                    ? true
                                                    : undefined
                                            }

                                        >

                                            {tickerItems.map(

                                                (text, index) => (

                                                    <span

                                                        className="pr-ticker-item"

                                                        key={`${copy}-${index}`}

                                                    >

                                                        {text}

                                                    </span>

                                                )

                                            )}

                                        </div>

                                    ))}

                                </div>

                            </div>

                        </div>

                    </>

                )}

                {/* =============================
                    PRESS RELEASE COLLECTION
                ============================= */}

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

                                    {pageContent.releasesTitle}

                                    {" "}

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

                                    {loading || error

                                        ? "--"

                                        : String(
                                            filteredReleases.length
                                        ).padStart(2, "0")

                                    }

                                </strong>

                                <span>

                                    PRESS RELEASES

                                </span>

                            </div>

                        </div>

                    )}

                    {/* =========================
                        SEARCH AND FILTERS
                    ========================= */}

                    <div className="pr-filter-area">

                        <div className="pr-search-box">

                            <Search size={19} />

                            <input

                                type="text"

                                placeholder={
                                    pageContent.searchPlaceholder
                                }

                                value={searchTerm}

                                aria-label="Search press releases"

                                onChange={(event) =>

                                    changeSearch(
                                        event.target.value
                                    )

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

                                        changeSort(
                                            event.target.value
                                        )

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

                    {/* =========================
                        INITIAL LOADING STATE
                    ========================= */}

                    {loading ? (

                        <div

                            className="pr-empty-state"

                            role="status"

                        >

                            <LoaderCircle size={32} />

                            <h3>

                                Loading articles...

                            </h3>

                            <p>

                                Fetching the latest stories
                                from PR Hub.

                            </p>

                        </div>

                    ) : error ? (

                        /* =====================
                           INITIAL ERROR STATE
                        ===================== */

                        <div

                            className="pr-empty-state"

                            role="alert"

                        >

                            <AlertCircle size={32} />

                            <h3>

                                Unable to load articles.

                            </h3>

                            <p>

                                {error}

                            </p>

                            <button

                                type="button"

                                onClick={retryLoading}

                            >

                                Try again

                                <ArrowRight size={16} />

                            </button>

                        </div>

                    ) : displayedReleases.length > 0 ? (

                        /* =====================
                           BLOG CARDS
                        ===================== */

                        <div className="pr-card-grid">

                            {displayedReleases.map(

                                (release, index) => (

                                    <article

                                        key={release.id}

                                        className={`pr-card pr-card--${cardSizes[index]}`}

                                    >

                                        <div className="pr-card-image">

                                            <img

                                                key={release.image}

                                                src={release.image}

                                                alt={release.imageAlt}

                                                loading="lazy"

                                                onError={handleImageError}

                                            />

                                            <span className="pr-card-company">

                                                {release.company}

                                            </span>

                                        </div>

                                        <div className="pr-card-content">

                                            <div className="pr-card-meta">

                                                <span>

                                                    {release.readTime}

                                                    {" · "}

                                                    {release.category}

                                                </span>

                                                <time
                                                    dateTime={
                                                        release.date ||
                                                        undefined
                                                    }
                                                >

                                                    {formatDate(
                                                        release.date
                                                    )}

                                                </time>

                                            </div>

                                            <h3>

                                                {release.title}

                                            </h3>

                                            <button

                                                type="button"

                                                className="pr-card-link"

                                                onClick={() =>

                                                    handleReadRelease(
                                                        release
                                                    )

                                                }

                                                disabled={!release.slug}

                                            >

                                                Read release

                                                <ArrowRight size={14} />

                                            </button>

                                        </div>

                                    </article>

                                )

                            )}

                        </div>

                    ) : (

                        /* =====================
                           EMPTY STATE
                        ===================== */

                        <div className="pr-empty-state">

                            <Search size={32} />

                            <h3>

                                {releases.length === 0

                                    ? "No articles published yet."

                                    : "No announcements found."

                                }

                            </h3>

                            <p>

                                {releases.length === 0

                                    ? "New stories will appear here once published."

                                    : "Try another search or choose a different category."

                                }

                            </p>

                            {releases.length > 0 && (

                                <button

                                    type="button"

                                    onClick={clearFilters}

                                >

                                    Clear filters

                                    <ArrowRight size={16} />

                                </button>

                            )}

                        </div>

                    )}

                    {/* =========================
                        PAGINATION SUMMARY
                    ========================= */}

                    {!loading &&

                        !error &&

                        filteredReleases.length > 0 && (

                            <p className="pr-pagination-summary">

                                SHOWING {rangeStart}
                                &ndash;{rangeEnd} OF{" "}
                                {filteredReleases.length} RELEASES

                            </p>

                        )}

                    {/* =========================
                        PAGINATION CONTROLS
                    ========================= */}

                    {!loading &&
                        !error &&
                        totalPages > 1 && (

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

                                    page === "..." ? (

                                        <span

                                            key={`ellipsis-${index}`}

                                            className="pr-page-ellipsis"

                                        >

                                            &hellip;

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

                                disabled={
                                    currentPage === totalPages
                                }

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

                {/* =============================
                    RELEASE PRESS BANNER
                ============================= */}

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

                {/* =============================
                    PAGE BOTTOM
                ============================= */}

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
