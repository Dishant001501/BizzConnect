
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    Newspaper,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import BlogForm from "../Components/BlogForm";

import {
    getBlogById,
    updateBlog,
    publishBlog,
} from "../Services/adminBlogService";

import "../Styles/BlogForm.css";
import "../Styles/ManageBlogs.css";

function normalizeBlog(blog) {
    return {
        _id: blog._id,
        status: blog.status || "draft",

        title: blog.title || "",
        category: blog.category || "",
        shortDescription: blog.shortDescription || "",
        coverImage: blog.coverImage || "",
        coverImageAlt: blog.coverImageAlt || "",
        coverImageCredit: blog.coverImageCredit || "",
        content: blog.content || "",

        author: {
            name: blog.author?.name || "",
            designation: blog.author?.designation || "",
            companyName: blog.author?.companyName || "",
            photo: blog.author?.photo || "",
            bio: blog.author?.bio || "",
            linkedin: blog.author?.linkedin || "",
        },

        tags: Array.isArray(blog.tags) ? blog.tags : [],
        isFeatured: Boolean(blog.isFeatured),
        metaTitle: blog.metaTitle || "",
        metaDescription: blog.metaDescription || "",
    };
}

function EditBlogForm({ blogId }) {
    const navigate = useNavigate();

    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [loadError, setLoadError] = useState("");
    const [submitError, setSubmitError] = useState("");
    const [retryKey, setRetryKey] = useState(0);

    const requestInProgress = useRef(false);

    // Fetch existing article

    useEffect(() => {
        const controller = new AbortController();

        const fetchBlog = async () => {
            setLoading(true);
            setLoadError("");
            setBlog(null);

            try {
                const response = await getBlogById(
                    blogId,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                if (!response.success || !response.blog) {
                    throw new Error(
                        response.message ||
                        "Article could not be found."
                    );
                }

                setBlog(normalizeBlog(response.blog));
            } catch (error) {
                if (controller.signal.aborted) return;

                setLoadError(
                    error.response?.data?.message ||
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
    }, [blogId, retryKey]);

    // Update existing article

    const handleSubmit = async (blogData, action) => {
        if (requestInProgress.current || !blog) return;

        requestInProgress.current = true;

        setSubmitting(true);
        setSubmitError("");

        let changesSaved = false;

        try {
            const response = await updateBlog(
                blogId,
                blogData
            );

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to update article."
                );
            }

            changesSaved = true;

            // Publish only when explicitly requested
            // for an existing draft.

            if (
                blog.status === "draft" &&
                action === "published"
            ) {
                const publishResponse =
                    await publishBlog(blogId);

                if (!publishResponse.success) {
                    throw new Error(
                        publishResponse.message ||
                        "Unable to publish article."
                    );
                }
            }

            // Existing published and archived articles
            // are updated without requesting a status change.

            navigate("/blogs", {
                replace: true,
            });

        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.message ||
                "Something went wrong.";

            setSubmitError(
                changesSaved
                    ? `Article changes were saved, but publishing could not be confirmed. ${message}`
                    : message
            );
        } finally {
            requestInProgress.current = false;
            setSubmitting(false);
        }
    };

    return (
        <section className="create-blog-page">

            <div className="create-blog-header">

                <Link
                    to="/blogs"
                    className="create-blog-back"
                >
                    <ArrowLeft size={17} />
                    Back to Blogs
                </Link>

                <div className="create-blog-eyebrow">
                    <Newspaper size={14} />
                    EDITORIAL WORKSPACE
                </div>

                <h1>Edit Article</h1>

                <p>
                    Update article content, images and original
                    author information.
                </p>

            </div>

            {loading ? (
                <div
                    className="blog-state-container"
                    role="status"
                >
                    <LoaderCircle
                        size={32}
                        className="blog-spin"
                    />

                    <h3>Loading article...</h3>

                    <p>
                        Fetching existing article information.
                    </p>
                </div>

            ) : loadError ? (

                <div
                    className="blog-state-container"
                    role="alert"
                >
                    <div className="blog-error-icon">
                        <AlertCircle size={32} />
                    </div>

                    <h3>Unable to load article</h3>

                    <p>{loadError}</p>

                    <button
                        type="button"
                        className="blog-refresh-btn"
                        onClick={() =>
                            setRetryKey((previous) => previous + 1)
                        }
                    >
                        Try Again
                    </button>
                </div>

            ) : blog ? (

                <BlogForm
                    key={blogId}
                    initialData={blog}
                    onSubmit={handleSubmit}
                    submitting={submitting}
                    error={submitError}
                />

            ) : null}

        </section>
    );
}

function EditBlog() {
    const { blogId } = useParams();

    return (
        <EditBlogForm
            key={blogId}
            blogId={blogId}
        />
    );
}

export default EditBlog;
