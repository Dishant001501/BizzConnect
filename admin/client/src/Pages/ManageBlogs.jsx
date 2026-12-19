
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Newspaper,
    Search,
    AlertCircle,
    LoaderCircle,
    ChevronLeft,
    ChevronRight,
    X,
    Plus,
} from "lucide-react";

import { getBlogs } from "../Services/adminBlogService";

import BlogTable from "../Components/BlogTable";

import "../Styles/ManageBlogs.css";

// ========================================
// MAIN COMPONENT
// ========================================

function ManageBlogs() {

    // ========================================
    // STATES
    // ========================================

    const [blogs, setBlogs] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [debouncedSearch, setDebouncedSearch] =
        useState("");

    const [page, setPage] = useState(1);

    const [refreshKey, setRefreshKey] = useState(0);

    const [pagination, setPagination] = useState({
        currentPage: 1,
        limit: 10,
        totalBlogs: 0,
        totalPages: 0,
    });

    // ========================================
    // SEARCH DEBOUNCE
    // ========================================

    useEffect(() => {

        const timeout = setTimeout(() => {

            setDebouncedSearch(search.trim());

            setPage(1);

        }, 400);

        return () => clearTimeout(timeout);

    }, [search]);

    // ========================================
    // FETCH BLOGS
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        const fetchBlogs = async () => {

            setLoading(true);

            setError("");

            try {

                const response = await getBlogs(
                    {
                        search: debouncedSearch,
                        page,
                        limit: 10,
                    },
                    controller.signal
                );

                if (controller.signal.aborted) return;

                if (!response.success) {

                    throw new Error(
                        response.message ||
                        "Unable to fetch blogs"
                    );

                }

                setBlogs(response.blogs || []);

                setPagination(response.pagination);

            } catch (error) {

                if (controller.signal.aborted) return;

                setBlogs([]);

                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to fetch blogs"
                );

            } finally {

                if (!controller.signal.aborted) {

                    setLoading(false);

                }

            }

        };

        fetchBlogs();

        return () => controller.abort();

    }, [page, debouncedSearch, refreshKey]);

    // ========================================
    // REFRESH AFTER DELETE OR RETRY
    // ========================================

    const handleRefresh = () => {

        setRefreshKey(
            (previous) => previous + 1
        );

    };

    // ========================================
    // RENDER PAGE
    // ========================================

    return (

        <section className="manage-blogs-page">

            {/* PAGE HEADER */}

            <div className="blog-management-header">

                <div>

                    <div className="blog-page-eyebrow">

                        <Newspaper size={13} />

                        EDITORIAL WORKSPACE

                    </div>

                    <h1>Manage Blogs</h1>

                    <p>
                        Create, manage and publish articles
                        on Bizzconnect PR Hub.
                    </p>

                </div>

                {/* HEADER ACTIONS */}

                <div className="blog-header-actions">

                    <Link
                        to="/blogs/create"
                        className="blog-create-btn"
                    >

                        <Plus size={17} />

                        Create Blog

                    </Link>

                </div>

            </div>

            {/* BLOG LIST */}

            <div className="blog-list-container">

                <div className="blog-list-header">

                    <div>

                        <h2>All Articles</h2>

                        <p>
                            Manage your editorial content
                            and submitted articles.
                        </p>

                    </div>

                    <span className="blog-count-label">

                        {loading || error
                            ? "—"
                            : `${pagination.totalBlogs} ${
                                pagination.totalBlogs === 1
                                    ? "Article"
                                    : "Articles"
                            }`}

                    </span>

                </div>

                {/* SEARCH */}

                <div className="blog-search-section">

                    <div className="blog-search-box">

                        <Search size={18} />

                        <input
                            type="search"
                            aria-label="Search articles"
                            placeholder="Search by title, author or category..."
                            value={search}
                            maxLength={100}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />

                        {search && (

                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => setSearch("")}
                            >

                                <X size={17} />

                            </button>

                        )}

                    </div>

                </div>

                {/* LOADING STATE */}

                {loading ? (

                    <div
                        className="blog-state-container"
                        role="status"
                    >

                        <LoaderCircle
                            size={32}
                            className="blog-spin"
                        />

                        <h3>Loading articles...</h3>

                        <p>
                            Fetching your PR Hub content.
                        </p>

                    </div>

                ) : error ? (

                    /* ERROR STATE */

                    <div
                        className="blog-state-container"
                        role="alert"
                    >

                        <div className="blog-error-icon">

                            <AlertCircle size={32} />

                        </div>

                        <h3>Unable to load articles</h3>

                        <p>{error}</p>

                        <button
                            type="button"
                            className="blog-refresh-btn"
                            onClick={handleRefresh}
                        >

                            Try Again

                        </button>

                    </div>

                ) : blogs.length === 0 ? (

                    /* EMPTY STATE */

                    <div className="blog-state-container">

                        <div className="blog-empty-icon">

                            <Newspaper size={32} />

                        </div>

                        <h3>No articles found</h3>

                        <p>

                            {debouncedSearch
                                ? "Try searching with another keyword."
                                : "Your PR Hub articles will appear here."}

                        </p>

                        {!debouncedSearch && (

                            <Link
                                to="/blogs/create"
                                className="blog-create-btn"
                            >

                                <Plus size={17} />

                                Create Your First Blog

                            </Link>

                        )}

                    </div>

                ) : (

                    /* BLOG TABLE */

                    <BlogTable
                        blogs={blogs}
                        onDeleted={() => {

                            if (
                                blogs.length === 1 &&
                                page > 1
                            ) {

                                setPage((previous) =>
                                    Math.max(
                                        1,
                                        previous - 1
                                    )
                                );

                            }

                            handleRefresh();

                        }}
                    />

                )}

                {/* PAGINATION */}

                {!loading &&
                    !error &&
                    pagination.totalBlogs > 0 && (

                        <div className="blog-pagination">

                            <p>

                                Showing{" "}

                                {(page - 1) *
                                    pagination.limit + 1}

                                {" "}–{" "}

                                {Math.min(
                                    page * pagination.limit,
                                    pagination.totalBlogs
                                )}

                                {" "}of{" "}

                                {pagination.totalBlogs} articles

                            </p>

                            <div className="blog-pagination-buttons">

                                {/* PREVIOUS PAGE */}

                                <button
                                    type="button"
                                    aria-label="Previous page"
                                    disabled={page <= 1}
                                    onClick={() =>
                                        setPage(
                                            (previous) =>
                                                previous - 1
                                        )
                                    }
                                >

                                    <ChevronLeft size={17} />

                                </button>

                                {/* CURRENT PAGE */}

                                <span>
                                    {page} / {pagination.totalPages}
                                </span>

                                {/* NEXT PAGE */}

                                <button
                                    type="button"
                                    aria-label="Next page"
                                    disabled={
                                        page >= pagination.totalPages
                                    }
                                    onClick={() =>
                                        setPage(
                                            (previous) =>
                                                previous + 1
                                        )
                                    }
                                >

                                    <ChevronRight size={17} />

                                </button>

                            </div>

                        </div>

                    )}

            </div>

        </section>

    );

}

export default ManageBlogs;
