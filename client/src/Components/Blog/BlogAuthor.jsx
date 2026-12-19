
import { useState } from "react";
import { ExternalLink } from "lucide-react";

function getInitials(name) {
    return name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase();
}

function BlogAuthor({ author }) {
    const [imageFailed, setImageFailed] = useState(false);

    const name = author?.name?.trim();

    if (!name) return null;

    const authorRole = [
        author.designation,
        author.companyName,
    ]
        .filter(Boolean)
        .join(" · ");

    const hasPhoto =
        /^https:\/\//i.test(author.photo || "") &&
        !imageFailed;

    const hasLinkedin =
        /^https:\/\/(?:[a-z0-9-]+\.)?linkedin\.com\//i.test(
            author.linkedin || ""
        );

    return (
        <section
            className="bd-author"
            aria-label="About the author"
        >

            <span className="bd-author-eyebrow">
                ABOUT THE AUTHOR
            </span>

            <div className="bd-author-avatar">

                {hasPhoto ? (

                    <img
                        src={author.photo}
                        alt={name}
                        loading="lazy"
                        onError={() =>
                            setImageFailed(true)
                        }
                    />

                ) : (

                    <span>{getInitials(name)}</span>

                )}

            </div>

            <h2>{name}</h2>

            {authorRole && (

                <p className="bd-author-role">
                    {authorRole}
                </p>

            )}

            {author.bio && (

                <p className="bd-author-bio">
                    {author.bio}
                </p>

            )}

            {hasLinkedin && (

                <a
                    className="bd-author-link"
                    href={author.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Connect on LinkedIn

                    <ExternalLink size={15} />
                </a>

            )}

        </section>
    );
}

export default BlogAuthor;
