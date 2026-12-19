
import { useState } from "react";

function formatDate(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function isValidImageUrl(value) {
    return (
        typeof value === "string" &&
        /^https:\/\//i.test(value.trim())
    );
}

function getInitials(name = "") {
    return name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase();
}

// Adaptive cover image

function HeroCover({ blog }) {
    const [imageFailed, setImageFailed] = useState(false);

    const hasImage =
        isValidImageUrl(blog.coverImage) &&
        !imageFailed;

    const imageUrl = hasImage
        ? blog.coverImage.trim()
        : "";

    return (
        <figure className="bd-hero-media">

            {hasImage ? (

                <>
                    {/* Blurred background */}

                    <img
                        className="bd-hero-cover-background"
                        src={imageUrl}
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                    />

                    {/* Background overlay */}

                    <div
                        className="bd-hero-image-overlay"
                        aria-hidden="true"
                    />

                    {/* Complete original image */}

                    <img
                        className="bd-hero-cover-image"
                        src={imageUrl}
                        alt={
                            blog.coverImageAlt ||
                            blog.title ||
                            "Article cover"
                        }
                        fetchPriority="high"
                        decoding="async"
                        onError={() => setImageFailed(true)}
                    />

                    {blog.coverImageCredit && (
                        <figcaption className="bd-hero-credit">
                            {blog.coverImageCredit}
                        </figcaption>
                    )}

                </>

            ) : (

                <div className="bd-hero-fallback">

                    <div
                        className="bd-fallback-decoration"
                        aria-hidden="true"
                    />

                    <div className="bd-fallback-brand">
                        Bizz<span>connect.</span>
                    </div>

                    <span className="bd-fallback-label">
                        PR HUB
                    </span>

                    <div className="bd-fallback-line" />

                </div>

            )}

        </figure>
    );
}

// Hero author information

function HeroAuthor({ author }) {
    const [photoFailed, setPhotoFailed] = useState(false);

    const name = author?.name?.trim();

    if (!name) return null;

    const role = [
        author.designation,
        author.companyName,
    ]
        .filter(Boolean)
        .join(" · ");

    const hasPhoto =
        isValidImageUrl(author.photo) &&
        !photoFailed;

    return (
        <div className="bd-hero-author">

            <div className="bd-hero-author-avatar">

                {hasPhoto ? (

                    <img
                        src={author.photo.trim()}
                        alt={name}
                        loading="lazy"
                        onError={() => setPhotoFailed(true)}
                    />

                ) : (

                    <span>{getInitials(name)}</span>

                )}

            </div>

            <div className="bd-hero-author-info">

                <span className="bd-hero-author-name">
                    {name}
                </span>

                {role && (
                    <span className="bd-hero-author-role">
                        {role}
                    </span>
                )}

            </div>

        </div>
    );
}

// Main article header

function BlogHeader({ blog }) {
    if (!blog) return null;

    const publishedDate = formatDate(blog.publishedAt);

    const readingTime =
        Number(blog.readingTime) > 0
            ? Number(blog.readingTime)
            : 1;

    return (
        <header className="bd-header bd-split-header">

            <div className="bd-split-hero">

                <HeroCover
                    key={blog.coverImage || "fallback"}
                    blog={blog}
                />

                <div className="bd-hero-panel">

                    <div
                        className="bd-hero-accent"
                        aria-hidden="true"
                    />

                    <div className="bd-hero-title-area">

                        <h1 className="bd-hero-title">
                            {blog.title}
                        </h1>

                    </div>

                    <div className="bd-hero-footer">

                        <HeroAuthor
                            key={blog.author?.photo || "author"}
                            author={blog.author}
                        />

                        <div className="bd-hero-meta">

                            {publishedDate && (
                                <>
                                    <time dateTime={blog.publishedAt}>
                                        {publishedDate}
                                    </time>

                                    <span
                                        className="bd-hero-meta-dot"
                                        aria-hidden="true"
                                    />
                                </>
                            )}

                            <span>
                                {readingTime} min read
                            </span>

                        </div>

                    </div>

                </div>

            </div>

            {blog.shortDescription && (

                <div className="bd-article-introduction">

                    <p>{blog.shortDescription}</p>

                </div>

            )}

        </header>
    );
}

export default BlogHeader;
