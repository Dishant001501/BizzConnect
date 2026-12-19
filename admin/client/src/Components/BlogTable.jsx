
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
    Newspaper,
    Star,
    Pencil,
    Trash2,
    LoaderCircle,
    AlertCircle,
    X,
} from "lucide-react";

import { deleteBlog } from "../Services/adminBlogService";

// ========================================
// FORMAT DATE
// ========================================

function formatDate(date) {
    if (!date) return "—";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
        return "—";
    }

    return value.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

// ========================================
// BLOG TABLE
// ========================================

function BlogTable({
    blogs = [],
    onDeleted,
}) {
    const [selectedBlog, setSelectedBlog] =
        useState(null);

    const [deleting, setDeleting] =
        useState(false);

    const [deleteError, setDeleteError] =
        useState("");

    const dialogRef = useRef(null);
    const deleteInProgress = useRef(false);

    // ========================================
    // OPEN / CLOSE MODAL
    // ========================================

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (selectedBlog && !dialog.open) {
            dialog.showModal();
        } else if (!selectedBlog && dialog.open) {
            dialog.close();
        }
    }, [selectedBlog]);

    const openDeleteModal = (blog) => {
        if (deleteInProgress.current) return;

        setDeleteError("");
        setSelectedBlog(blog);
    };

    const closeDeleteModal = () => {
        if (deleteInProgress.current) return;

        setSelectedBlog(null);
        setDeleteError("");
    };

    // ========================================
    // CONFIRM DELETE
    // ========================================

    const handleDelete = async () => {
        if (!selectedBlog || deleteInProgress.current) {
            return;
        }

        const blogId = selectedBlog._id;

        deleteInProgress.current = true;

        setDeleting(true);
        setDeleteError("");

        try {
            const response = await deleteBlog(blogId);

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Unable to delete article."
                );
            }

            setSelectedBlog(null);

            dialogRef.current?.close();

            onDeleted?.(blogId);

        } catch (error) {
            setDeleteError(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong while deleting."
            );

        } finally {
            deleteInProgress.current = false;
            setDeleting(false);
        }
    };

    // ========================================
    // TABLE UI
    // ========================================

    return (
        <>

            <div className="blog-table-wrapper">

                <table className="blog-table">

                    <thead>
                        <tr>
                            <th>Article</th>
                            <th>Author</th>
                            <th>Category</th>
                            <th>Status</th>
                            <th>Created Date</th>
                            <th>Views</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {blogs.map((blog) => (

                            <tr key={blog._id}>

                                {/* ARTICLE */}

                                <td>
                                    <div className="blog-table-article">

                                        <div className="blog-table-image">

                                            <Newspaper size={22} />

                                            {blog.coverImage && (
                                                <img
                                                    src={blog.coverImage}
                                                    alt=""
                                                    loading="lazy"
                                                    onError={(event) => {
                                                        event.currentTarget.style.display =
                                                            "none";
                                                    }}
                                                />
                                            )}

                                        </div>

                                        <div className="blog-table-info">

                                            <h3>{blog.title}</h3>

                                            <div className="blog-table-meta">

                                                <span>
                                                    {blog.readingTime || 0} min read
                                                </span>

                                                {blog.isFeatured && (
                                                    <span className="blog-featured-label">
                                                        <Star size={12} />
                                                        Featured
                                                    </span>
                                                )}

                                            </div>

                                        </div>

                                    </div>
                                </td>

                                {/* AUTHOR */}

                                <td>
                                    <div className="blog-table-author">

                                        <strong>
                                            {blog.author?.name ||
                                                "Not assigned"}
                                        </strong>

                                        <span>
                                            {blog.author?.companyName ||
                                                "—"}
                                        </span>

                                    </div>
                                </td>

                                {/* CATEGORY */}

                                <td>
                                    {blog.category || "—"}
                                </td>

                                {/* STATUS */}

                                <td>
                                    <span
                                        className={`blog-status blog-status-${blog.status}`}
                                    >
                                        <span />
                                        {blog.status}
                                    </span>
                                </td>

                                {/* CREATED DATE */}

                                <td>
                                    {formatDate(blog.createdAt)}
                                </td>

                                {/* VIEWS */}

                                <td>
                                    {blog.views || 0}
                                </td>

                                {/* ACTIONS */}

                                <td>

                                    <div className="blog-table-actions">

                                        <Link
                                            to={`/blogs/edit/${encodeURIComponent(blog._id)}`}
                                            className="blog-action-btn blog-action-edit"
                                            title="Edit article"
                                            aria-label={`Edit ${blog.title}`}
                                        >
                                            <Pencil size={15} />
                                            <span>Edit</span>
                                        </Link>

                                        <button
                                            type="button"
                                            className="blog-action-btn blog-action-delete"
                                            disabled={deleting}
                                            onClick={() =>
                                                openDeleteModal(blog)
                                            }
                                            title="Delete article"
                                            aria-label={`Delete ${blog.title}`}
                                        >
                                            <Trash2 size={15} />
                                            <span>Delete</span>
                                        </button>

                                    </div>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            {/* ========================================
                CUSTOM DELETE CONFIRMATION MODAL
            ======================================== */}

            <dialog
                ref={dialogRef}
                className="blog-delete-dialog"
                aria-labelledby="blog-delete-title"
                aria-describedby="blog-delete-description"
                onCancel={(event) => {
                    event.preventDefault();
                    closeDeleteModal();
                }}
            >

                <div className="blog-delete-modal">

                    {/* MODAL HEADER */}

                    <div className="blog-delete-modal-header">

                        <div className="blog-delete-modal-icon">
                            <Trash2 size={25} />
                        </div>

                        <button
                            type="button"
                            className="blog-delete-modal-close"
                            onClick={closeDeleteModal}
                            disabled={deleting}
                            aria-label="Close delete confirmation"
                        >
                            <X size={20} />
                        </button>

                    </div>

                    {/* TITLE */}

                    <h2 id="blog-delete-title">
                        Delete Article?
                    </h2>

                    <p
                        id="blog-delete-description"
                        className="blog-delete-modal-description"
                    >
                        Are you sure you want to delete
                        this article?
                    </p>

                    {/* SELECTED BLOG INFORMATION */}

                    <div className="blog-delete-modal-article">

                        <strong>
                            {selectedBlog?.title}
                        </strong>

                        <span>
                            {selectedBlog?.status === "published"
                                ? "Published article"
                                : selectedBlog?.status === "archived"
                                    ? "Archived article"
                                    : "Draft article"}
                        </span>

                    </div>

                    {/* WARNING */}

                    <div className="blog-delete-modal-warning">

                        <AlertCircle size={18} />

                        <p>
                            This action is permanent and
                            cannot be undone.

                            {selectedBlog?.status === "published" &&
                                " This article will also be removed from PR Hub."}
                        </p>

                    </div>

                    {/* API ERROR */}

                    {deleteError && (
                        <div
                            className="blog-delete-error"
                            role="alert"
                        >
                            <AlertCircle size={17} />

                            <span>{deleteError}</span>
                        </div>
                    )}

                    {/* MODAL BUTTONS */}

                    <div className="blog-delete-modal-actions">

                        <button
                            type="button"
                            className="blog-delete-modal-cancel"
                            onClick={closeDeleteModal}
                            disabled={deleting}
                            autoFocus
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="blog-delete-modal-confirm"
                            disabled={deleting}
                            onClick={handleDelete}
                        >

                            {deleting ? (
                                <LoaderCircle
                                    size={17}
                                    className="blog-spin"
                                />
                            ) : (
                                <Trash2 size={17} />
                            )}

                            {deleting
                                ? "Deleting..."
                                : "Delete Article"}

                        </button>

                    </div>

                </div>

            </dialog>

        </>
    );
}

export default BlogTable;
