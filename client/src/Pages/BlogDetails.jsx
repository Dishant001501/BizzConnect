
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    ArrowLeft,
    ArrowRight,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

// Components

import Footer from "../Components/Footer.jsx";
import BlogHeader from "../Components/Blog/BlogHeader.jsx";
import BlogContent from "../Components/Blog/BlogContent.jsx";
import BlogAuthor from "../Components/Blog/BlogAuthor.jsx";
import BlogAppearance from "../Components/Blog/BlogAppearance.jsx";

// Custom Hook

import useBlogAppearance from "../Hooks/useBlogAppearance.js";

// API Service

import { getBlogBySlug } from "../Services/blogService.js";

// Styles

import "../Styles/BlogDetails.css";
import "../Styles/BlogAppearance.css";
import "../Styles/BlogHeroLayout.css";

// ========================================
// BLOG DETAILS PAGE
// ========================================

function BlogDetails() {

    const { slug } = useParams();

    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notFound, setNotFound] = useState(false);
    const [retryCount, setRetryCount] = useState(0);

    // ========================================
    // READING APPEARANCE SETTINGS
    // ========================================

    const {
        textSize,
        width,
        setTextSize,
        setWidth,
        resetAppearance,
    } = useBlogAppearance();

    // ========================================
    // FETCH ARTICLE
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant",
        });

        const fetchBlog = async () => {

            setLoading(true);
            setError("");
            setNotFound(false);
            setBlog(null);

            try {

                const response = await getBlogBySlug(
                    slug,
                    controller.signal
                );

                if (controller.signal.aborted) {
                    return;
                }

                if (!response?.blog) {

                    setNotFound(true);

                    throw new Error(
                        "This article is unavailable."
                    );
                }

                setBlog(response.blog);

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                if (
                    error.status === 404 ||
                    error.response?.status === 404
                ) {
                    setNotFound(true);
                }

                setError(
                    error.message ||
                    "Unable to load article."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }
        };

        fetchBlog();

        return () => controller.abort();

    }, [slug, retryCount]);

    // ========================================
    // UPDATE BROWSER TITLE
    // ========================================

    useEffect(() => {

        if (!blog?.title) return;

        const previousTitle = document.title;

        document.title =
            `${blog.title} | Bizzconnect PR Hub`;

        return () => {
            document.title = previousTitle;
        };

    }, [blog?.title]);

    // ========================================
    // PAGE UI
    // ========================================

    return (
        <>

            <main
                className="bd-page"
                data-text-size={textSize}
                data-reading-width={width}
            >

                <div className="bd-container">

                    {/* LOADING STATE */}

                    {loading ? (

                        <div
                            className="bd-state"
                            role="status"
                        >

                            <LoaderCircle
                                size={36}
                                className="bd-spinner"
                            />

                            <h2>
                                Loading article...
                            </h2>

                            <p>
                                Preparing your reading experience.
                            </p>

                        </div>

                    ) : error ? (

                        /* ERROR STATE */

                        <div
                            className="bd-state"
                            role="alert"
                        >

                            <AlertCircle size={36} />

                            <h2>
                                {notFound
                                    ? "Article not found"
                                    : "Unable to load article"}
                            </h2>

                            <p>{error}</p>

                            {!notFound && (

                                <button
                                    type="button"
                                    className="bd-retry-btn"
                                    onClick={() =>
                                        setRetryCount(
                                            (previous) =>
                                                previous + 1
                                        )
                                    }
                                >

                                    Try Again

                                    <ArrowRight size={16} />

                                </button>

                            )}

                        </div>

                    ) : blog && (

                        /* COMPLETE BLOG ARTICLE */

                        <article
                            className="bd-article"
                            key={blog._id || slug}
                        >

                            {/* COVER IMAGE AND BLACK BANNER */}

                            <BlogHeader blog={blog} />

                            {/* CUSTOMIZABLE READING AREA */}

                            <div className="bd-reading-area">

                                {/* APPEARANCE SETTINGS */}

                                <BlogAppearance
                                    textSize={textSize}
                                    width={width}
                                    onTextSizeChange={
                                        setTextSize
                                    }
                                    onWidthChange={
                                        setWidth
                                    }
                                    onReset={
                                        resetAppearance
                                    }
                                />

                                {/* ARTICLE CONTENT */}

                                <BlogContent
                                    content={blog.content}
                                />

                                {/* ORIGINAL AUTHOR */}

                                <BlogAuthor
                                    author={blog.author}
                                />

                                {/* BOTTOM NAVIGATION */}

                                <div className="bd-bottom">

                                    <Link
                                        to="/pr-hub"
                                        className="bd-more-link"
                                    >

                                        <ArrowLeft size={16} />

                                        Explore More Stories

                                    </Link>

                                </div>

                            </div>

                        </article>

                    )}

                </div>

            </main>

            <Footer />

        </>
    );
}

export default BlogDetails;
