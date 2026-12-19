const sanitizeHtml = require("./sanitizeHtml.bundle.cjs");

// ========================================
// SANITIZE BLOG CONTENT
// ========================================

const sanitizeBlogContent = (content) => {

    if (typeof content !== "string") {
        return "";
    }

    return sanitizeHtml(content, {

        // ====================================
        // ALLOWED HTML TAGS
        // ====================================

        allowedTags: [

            // Headings
            "h1", "h2", "h3", "h4", "h5", "h6",

            // Text formatting
            "p", "br", "hr",
            "strong", "b",
            "em", "i",
            "u", "s", "strike",
            "del", "mark",
            "sub", "sup",
            "span", "div",

            // Lists
            "ul", "ol", "li",

            // Links
            "a",

            // Images
            "img", "figure", "figcaption",

            // Quotes
            "blockquote",

            // Code
            "pre", "code",

            // Tables
            "table", "thead", "tbody",
            "tfoot", "tr", "th", "td",
            "caption",

        ],

        // ====================================
        // ALLOWED HTML ATTRIBUTES
        // ====================================

        allowedAttributes: {

            a: [
                "href",
                "title",
                "target",
                "rel",
            ],

            img: [
                "src",
                "alt",
                "title",
                "width",
                "height",
                "loading",
            ],

            ol: ["start"],

            th: [
                "colspan",
                "rowspan",
                "scope",
            ],

            td: [
                "colspan",
                "rowspan",
            ],

            h1: ["style"],
            h2: ["style"],
            h3: ["style"],
            h4: ["style"],
            h5: ["style"],
            h6: ["style"],
            p: ["style"],
            div: ["style"],

        },

        // ====================================
        // ALLOWED TEXT ALIGNMENT
        // ====================================

        allowedStyles: {

            "*": {

                "text-align": [
                    /^(left|right|center|justify)$/,
                ],

            },

        },

        // ====================================
        // SAFE URL PROTOCOLS
        // ====================================

        allowedSchemes: [
            "http",
            "https",
            "mailto",
        ],

        allowedSchemesByTag: {

            img: ["https"],

        },

        allowedSchemesAppliedToAttributes: [
            "href",
            "src",
        ],

        allowProtocolRelative: false,

        // ====================================
        // REMOVE UNSAFE CONTENT
        // ====================================

        disallowedTagsMode: "discard",

        nonTextTags: [
            "script",
            "style",
            "textarea",
            "option",
            "noscript",
            "iframe",
        ],

        // ====================================
        // SECURE EXTERNAL LINKS
        // ====================================

        transformTags: {

            a: (tagName, attribs) => {

                return {

                    tagName: "a",

                    attribs: {

                        ...attribs,

                        target: "_blank",

                        rel: "noopener noreferrer",

                    },

                };

            },

            img: (tagName, attribs) => {

                return {

                    tagName: "img",

                    attribs: {

                        ...attribs,

                        loading: "lazy",

                    },

                };

            },

        },

        // ====================================
        // REMOVE INVALID IMAGES
        // ====================================

        exclusiveFilter: (frame) => {

            if (frame.tag === "img") {

                return !/^https:\/\//i.test(
                    frame.attribs.src || ""
                );

            }

            return false;

        },

    }).trim();

};

// ========================================
// CONVERT HTML INTO PLAIN TEXT
// ========================================

const getPlainText = (content) => {

    if (typeof content !== "string") {
        return "";
    }

    return sanitizeHtml(
        content.replace(/<[^>]+>/g, "$& "),
        {

            allowedTags: [],

            allowedAttributes: {},

        }

    )
        .replace(/&nbsp;|&#160;/gi, " ")
        .replace(/\s+/g, " ")
        .trim();

};

// ========================================
// CALCULATE ESTIMATED READING TIME
// ========================================

const calculateReadingTime = (content) => {

    const plainText = getPlainText(content);

    if (!plainText) {
        return 0;
    }

    const wordCount = plainText
        .split(/\s+/)
        .filter(Boolean)
        .length;

    const wordsPerMinute = 200;

    return Math.max(
        1,
        Math.ceil(wordCount / wordsPerMinute)
    );

};

// ========================================
// EXPORT UTILITIES
// ========================================

module.exports = {

    sanitizeBlogContent,

    getPlainText,

    calculateReadingTime,

};