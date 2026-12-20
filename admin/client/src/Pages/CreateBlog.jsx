
import { useRef, useState } from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    ArrowLeft,
    Newspaper,
} from "lucide-react";

// ========================================
// COMPONENTS
// ========================================

import BlogForm from "../Components/BlogForm";

// ========================================
// API SERVICE
// ========================================

import {
    createBlog,
} from "../Services/adminBlogService";

// ========================================
// STYLES
// ========================================

import "../Styles/BlogForm.css";

// ========================================
// CREATE BLOG PAGE
// ========================================

function CreateBlog() {

    const navigate = useNavigate();

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const requestInProgress = useRef(false);

    // ========================================
    // OPTIMIZED SAVE OR PUBLISH ARTICLE
    // ========================================

    const handleSubmit = async (
        blogData,
        action
    ) => {

        // Prevent duplicate submissions.

        if (requestInProgress.current) {

            return;

        }

        requestInProgress.current = true;

        setSubmitting(true);

        setError("");

        const startTime = performance.now();

        try {

            // =================================
            // DETERMINE ARTICLE STATUS
            // =================================

            const status =
                action === "published"
                    ? "published"
                    : "draft";

            // =================================
            // SINGLE API REQUEST
            // =================================

            // Save Draft:
            // POST /blogs?status=draft
            //
            // Publish Article:
            // POST /blogs?status=published
            //
            // No additional publishing request.

            const response = await createBlog(
                blogData,
                status,
                true // Only the ID and status are needed here.
            );

            // =================================
            // VALIDATE SERVER RESPONSE
            // =================================

            if (!response?.success) {

                throw new Error(

                    response?.message ||
                    "Unable to save article."

                );

            }

            if (response.blog?.status !== status) {

                throw new Error(
                    "Unexpected article status. Check the blog list before retrying."
                );

            }

            // =================================
            // MEASURE API RESPONSE TIME
            // =================================

            const duration = (
                (performance.now() - startTime) / 1000
            ).toFixed(2);

            console.info(

                status === "published"
                    ? `Article published in ${duration} seconds`
                    : `Draft saved in ${duration} seconds`

            );

            // =================================
            // RETURN TO BLOG MANAGEMENT
            // =================================

            navigate("/blogs", {

                replace: true,

            });

        } catch (error) {

            const message =
                error.response?.data?.message ||
                error.message ||
                "Something went wrong.";

            // A network failure can occur
            // after a successful database save.

            if (!error.response) {

                setError(
                    `${message} Check the blog list before retrying.`
                );

            } else {

                setError(message);

            }

        } finally {

            requestInProgress.current = false;

            setSubmitting(false);

        }

    };

    // ========================================
    // PAGE UI
    // ========================================

    return (

        <section className="create-blog-page">

            {/* PAGE HEADER */}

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

                <h1>Create New Article</h1>

                <p>
                    Create, format and publish a new article
                    on Bizzconnect PR Hub.
                </p>

            </div>

            {/* ARTICLE FORM */}

            <BlogForm

                onSubmit={handleSubmit}

                submitting={submitting}

                error={error}

            />

        </section>

    );

}

export default CreateBlog;
