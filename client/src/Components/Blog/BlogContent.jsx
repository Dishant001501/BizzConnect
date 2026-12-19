
import { useEffect, useMemo, useRef } from "react";
import DOMPurify from "dompurify";

const SMALL_IMAGE_WIDTH = 480;

const ALLOWED_TAGS = [
    "p", "br", "hr", "div", "span",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "strong", "b", "em", "i", "u", "s",
    "mark", "sub", "sup",
    "blockquote",
    "ul", "ol", "li",
    "a", "img",
    "figure", "figcaption",
    "table", "thead", "tbody", "tfoot",
    "tr", "td", "th", "caption",
    "colgroup", "col",
    "pre", "code",
];

const ALLOWED_ATTR = [
    "href",
    "src",
    "alt",
    "title",
    "width",
    "height",
    "loading",
    "colspan",
    "rowspan",
    "start",
    "scope",
];

function prepareArticleContent(content) {
    const sanitized = DOMPurify.sanitize(
        typeof content === "string" ? content : "",
        {
            ALLOWED_TAGS,
            ALLOWED_ATTR,

            ALLOW_DATA_ATTR: false,
            ALLOW_ARIA_ATTR: false,

            FORBID_ATTR: [
                "style",
                "class",
                "id",
                "color",
                "face",
                "size",
                "align",
            ],

            FORBID_TAGS: [
                "script",
                "style",
                "iframe",
                "video",
                "audio",
                "object",
                "embed",
                "form",
            ],

            RETURN_DOM_FRAGMENT: true,
        }
    );

    // Prepare responsive images

    sanitized.querySelectorAll("img").forEach((image) => {
        image.setAttribute("loading", "lazy");
        image.setAttribute("decoding", "async");

        if (!image.hasAttribute("alt")) {
            image.setAttribute("alt", "Article image");
        }
    });

    // Responsive table wrappers

    sanitized.querySelectorAll("table").forEach((table) => {
        const wrapper = document.createElement("div");

        wrapper.className = "bd-table-wrapper";

        wrapper.setAttribute("role", "region");
        wrapper.setAttribute("aria-label", "Article table");
        wrapper.setAttribute("tabindex", "0");

        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
    });

    // Safe external hyperlinks

    sanitized.querySelectorAll("a").forEach((link) => {
        const href = link.getAttribute("href");

        if (!href) return;

        try {
            const url = new URL(
                href,
                window.location.href
            );

            const allowedProtocols = [
                "http:",
                "https:",
                "mailto:",
                "tel:",
            ];

            if (!allowedProtocols.includes(url.protocol)) {
                link.removeAttribute("href");
                return;
            }

            const isExternal =
                ["http:", "https:"].includes(url.protocol) &&
                url.origin !== window.location.origin;

            if (isExternal) {
                link.setAttribute("target", "_blank");

                link.setAttribute(
                    "rel",
                    "noopener noreferrer"
                );
            }

        } catch {
            link.removeAttribute("href");
        }
    });

    const container = document.createElement("div");

    container.appendChild(sanitized);

    return container.innerHTML;
}

// Identify the image and caption container

function getImageContainer(image) {
    const figure = image.closest("figure");

    if (
        figure &&
        figure.querySelectorAll("img").length === 1
    ) {
        return figure;
    }

    const paragraph = image.closest("p");

    if (
        paragraph &&
        paragraph.querySelectorAll("img").length === 1 &&
        !paragraph.textContent.trim()
    ) {
        return paragraph;
    }

    return image;
}

// Detect natural image size

function applyImageLayout(image) {
    if (!image.naturalWidth || !image.naturalHeight) {
        return;
    }

    // Keep images inside structured content

    if (
        image.closest(
            "table, ul, ol, blockquote, h1, h2, h3, h4, h5, h6"
        )
    ) {
        return;
    }

    const container = getImageContainer(image);

    container.classList.remove(
        "bd-media-float",
        "bd-media-large"
    );

    container.style.removeProperty("--bd-image-width");

    if (image.naturalWidth <= SMALL_IMAGE_WIDTH) {

        container.classList.add("bd-media-float");

        container.style.setProperty(
            "--bd-image-width",
            `${image.naturalWidth}px`
        );

    } else {

        container.classList.add("bd-media-large");

    }
}

function hideBrokenImage(image) {
    const container = getImageContainer(image);

    container.classList.remove(
        "bd-media-float",
        "bd-media-large"
    );

    container.style.removeProperty("--bd-image-width");

    image.hidden = true;

    if (
        container !== image &&
        !container.textContent.trim()
    ) {
        container.hidden = true;
    }
}

function BlogContent({ content = "" }) {
    const contentRef = useRef(null);

    const cleanContent = useMemo(
        () => prepareArticleContent(content),
        [content]
    );

    // Handle cached images

    useEffect(() => {
        const article = contentRef.current;

        if (!article) return;

        article.querySelectorAll("img").forEach((image) => {
            if (!image.complete) return;

            if (image.naturalWidth > 0) {
                applyImageLayout(image);
            } else {
                hideBrokenImage(image);
            }
        });

    }, [cleanContent]);

    const handleImageLoad = (event) => {
        const image = event.target;

        if (image.tagName === "IMG") {
            applyImageLayout(image);
        }
    };

    const handleImageError = (event) => {
        const image = event.target;

        if (image.tagName === "IMG") {
            hideBrokenImage(image);
        }
    };

    return (
        <section
            ref={contentRef}
            className="bd-content"
            aria-label="Article content"
            onLoadCapture={handleImageLoad}
            onErrorCapture={handleImageError}
            dangerouslySetInnerHTML={{
                __html: cleanContent,
            }}
        />
    );
}

export default BlogContent;
