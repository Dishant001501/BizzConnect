
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
    Newspaper,
    ImagePlus,
    UserRound,
    Tags,
    Save,
    Send,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import BlogEditor from "./BlogEditor";

import BlogImageField, {
    validateBlogImage,
} from "./BlogImageField";

import {
    createImageUploads,
} from "../Services/blogImageService";

import "../Styles/BlogForm.css";
import "../Styles/BlogImageField.css";

// ========================================
// DEFAULT BLOG DATA
// ========================================

function getInitialFormData(initialData) {
    return {
        title: initialData.title || "",
        category: initialData.category || "",

        coverImage: initialData.coverImage || "",
        coverImageAlt: initialData.coverImageAlt || "",
        coverImageCredit: initialData.coverImageCredit || "",

        content: initialData.content || "",

        author: {
            name: initialData.author?.name || "",
            companyName:
                initialData.author?.companyName || "",
            photo: initialData.author?.photo || "",
        },

        isFeatured: Boolean(initialData.isFeatured),

        metaTitle: initialData.metaTitle || "",
        metaDescription:
            initialData.metaDescription || "",
    };
}

// ========================================
// REUSABLE FORM FIELD
// ========================================

function FormField({
    label,
    multiline = false,
    fullWidth = false,
    ...props
}) {
    return (
        <label
            className={`blog-form-field ${
                fullWidth
                    ? "blog-form-field-full"
                    : ""
            }`}
        >
            <span>{label}</span>

            {multiline ? (
                <textarea {...props} />
            ) : (
                <input {...props} />
            )}
        </label>
    );
}

// ========================================
// SECTION HEADER
// ========================================

function SectionHeader({
    icon: Icon,
    title,
    description,
}) {
    return (
        <div className="blog-form-section-header">

            <div className="blog-form-section-icon">
                <Icon size={21} />
            </div>

            <div>
                <h2>{title}</h2>
                <p>{description}</p>
            </div>

        </div>
    );
}

// ========================================
// CHECK ARTICLE CONTENT
// ========================================

function hasArticleContent(html) {

    const document = new DOMParser()
        .parseFromString(html || "", "text/html");

    return Boolean(
        document.body.textContent.trim()
    );

}

// ========================================
// ERROR MESSAGE HELPER
// ========================================

function getErrorMessage(error, fallback) {

    return (
        error?.response?.data?.message ||
        error?.message ||
        fallback
    );

}

// ========================================
// MAIN BLOG FORM
// ========================================

function BlogForm({
    initialData = {},
    onSubmit,
    submitting = false,
    error = "",
}) {

    const isEditing = Boolean(initialData._id);

    const isPublished =
        initialData.status === "published";

    const isArchived =
        initialData.status === "archived";

    const [formData, setFormData] = useState(
        () => getInitialFormData(initialData)
    );

    const [tagsInput, setTagsInput] = useState(
        Array.isArray(initialData.tags)
            ? initialData.tags.join(", ")
            : ""
    );

    const [coverFile, setCoverFile] =
        useState(null);

    const [authorFile, setAuthorFile] =
        useState(null);

    const mounted = useRef(true);
    const [uploadState, setUploadState] = useState({});
    const [uploads] = useState(() => createImageUploads((kind, value) => {
        setUploadState(previous => ({ ...previous, [kind]: value }));
    }));

    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
            uploads.dispose();
        };
    }, [uploads]);

    // General form errors

    const [validationError, setValidationError] =
        useState("");

    // Independent image errors

    const [imageErrors, setImageErrors] = useState({
        cover: null,
        author: null,
    });

    const [checkingImage, setCheckingImage] =
        useState(false);

    const [processing, setProcessing] =
        useState(false);

    const requestInProgress = useRef(false);

    const busy =
        submitting ||
        processing ||
        checkingImage;

    // ========================================
    // FIELD UPDATES
    // ========================================

    const updateField = (field, value) => {

        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));

    };

    const updateAuthor = (field, value) => {

        setFormData((previous) => ({
            ...previous,

            author: {
                ...previous.author,
                [field]: value,
            },
        }));

    };

    // ========================================
    // IMAGE ERROR HANDLING
    // ========================================

    const setImageError = (
        kind,
        source,
        message,
        rejectedSelection = false
    ) => {

        setImageErrors((previous) => ({
            ...previous,

            [kind]: message
                ? {
                    source,
                    message,
                    rejectedSelection,
                }
                : null,
        }));

    };

    const clearImageError = (kind) => {

        setImageErrors((previous) => ({
            ...previous,
            [kind]: null,
        }));

    };

    const scrollToImageSection = (kind) => {

        document
            .getElementById(`blog-image-${kind}`)
            ?.scrollIntoView({
                block: "center",
            });

    };

    // ========================================
    // COVER IMAGE URL
    // ========================================

    const handleCoverUrlChange = (value) => {

        uploads.clear("cover");
        setCoverFile(null);

        clearImageError("cover");

        updateField("coverImage", value);

    };

    // ========================================
    // AUTHOR PHOTO URL
    // ========================================

    const handleAuthorUrlChange = (value) => {

        uploads.clear("author");
        setAuthorFile(null);

        clearImageError("author");

        updateAuthor("photo", value);

    };

    // ========================================
    // DEVICE IMAGE SELECTION
    // ========================================

    const handleImageSelection = async (
        file,
        kind
    ) => {

        if (busy || requestInProgress.current) {
            return;
        }

        clearImageError(kind);

        // Remove selected image

        if (!file) {
            uploads.clear(kind);

            if (kind === "cover") {

                setCoverFile(null);
                updateField("coverImage", "");

            } else {

                setAuthorFile(null);
                updateAuthor("photo", "");

            }

            return;

        }

        requestInProgress.current = true;

        setCheckingImage(true);

        try {

            // Validate format, file size and
            // maximum supported resolution.
            //
            // No fixed width or height requirement.

            await validateBlogImage(file, kind);
            if (!mounted.current) return;
            uploads.start(kind, file);

            if (kind === "cover") {

                setCoverFile(file);

                updateField("coverImage", "");

            } else {

                setAuthorFile(file);

                updateAuthor("photo", "");

            }

            clearImageError(kind);

        } catch (error) {

            setImageError(
                kind,
                "file",
                getErrorMessage(
                    error,
                    "Invalid image selected."
                ),
                true
            );

        } finally {

            setCheckingImage(false);

            requestInProgress.current = false;

        }

    };

    // ========================================
    // RETRY ONLY THE FAILED SLOT
    // ========================================
    function retryImage(kind, file) {
        if (!file || busy || requestInProgress.current) return;
        clearImageError(kind);
        uploads.start(kind, file, true);
    }

    // ========================================
    // SAVE OR PUBLISH ARTICLE
    // ========================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (busy || requestInProgress.current) {
            return;
        }

        setValidationError("");

        const action = isPublished
            ? "published"
            : isArchived
                ? "draft"
                : event.nativeEvent.submitter?.value ||
                  "draft";

        const title = formData.title.trim();

        const category = formData.category.trim();

        const authorName =
            formData.author.name.trim();

        const tags = [
            ...new Set(
                tagsInput
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter(Boolean)
            ),
        ];

        // ====================================
        // REQUIRED ARTICLE FIELDS
        // ====================================

        if (!title) {

            setValidationError(
                "Article title is required."
            );

            return;

        }

        if (!category) {

            setValidationError(
                "Category is required."
            );

            return;

        }

        // ====================================
        // REJECTED COVER IMAGE SELECTION
        // ====================================

        if (imageErrors.cover?.rejectedSelection) {

            scrollToImageSection("cover");

            return;

        }

        // ====================================
        // COMPULSORY COVER IMAGE
        // ====================================

        if (
            !coverFile &&
            !formData.coverImage.trim()
        ) {

            setImageError(
                "cover",
                "file",
                "Cover image is required. Please upload an image or enter a valid image URL."
            );

            scrollToImageSection("cover");

            return;

        }

        // ====================================
        // REJECTED AUTHOR IMAGE SELECTION
        // ====================================

        if (imageErrors.author?.rejectedSelection) {

            scrollToImageSection("author");

            return;

        }

        // ====================================
        // VALIDATE TAGS
        // ====================================

        if (tags.length > 15) {

            setValidationError(
                "You can add a maximum of 15 tags."
            );

            return;

        }

        // ====================================
        // PUBLISHING REQUIREMENTS
        // ====================================

        if (action === "published") {

            if (!hasArticleContent(formData.content)) {

                setValidationError(
                    "Article text is required before publishing."
                );

                return;

            }

            if (!authorName) {

                setValidationError(
                    "Original author name is required."
                );

                return;

            }

        }

        requestInProgress.current = true;

        setProcessing(true);

        let imageTask = null;
        const started = performance.now();

        try {

            let coverImage =
                formData.coverImage.trim();

            let authorPhoto =
                formData.author.photo.trim();

            // Reuse pending or completed uploads. Pasted URLs still go
            // through the existing browser and server checks.
            const tasks = [
                { kind: "cover", file: coverFile, url: coverImage },
                { kind: "author", file: authorFile, url: authorPhoto },
            ];
            const results = await Promise.allSettled(tasks.map(async ({ kind, file, url }) => {
                clearImageError(kind);
                if (file) return uploads.resolve(kind, file);
                if (url) await validateBlogImage(url, kind);
                return url;
            }));

            if (!mounted.current) return;
            const failed = results.findIndex(result => result.status === "rejected");
            if (failed !== -1) {
                const task = tasks[failed];
                if (task.file) {
                    // The upload field already shows an error and Retry.
                    scrollToImageSection(task.kind);
                    return;
                }
                imageTask = { kind: task.kind, source: "url" };
                throw results[failed].reason;
            }
            coverImage = results[0].value;
            authorPhoto = results[1].value;

            // Image processing complete

            imageTask = null;

            // ====================================
            // FINAL BLOG PAYLOAD
            // ====================================

            const payload = {

                title,

                category,

                coverImage,

                coverImageAlt:
                    formData.coverImageAlt.trim(),

                coverImageCredit:
                    formData.coverImageCredit.trim(),

                content: formData.content,

                author: {

                    name: authorName,

                    companyName:
                        formData.author.companyName.trim(),

                    photo: authorPhoto,

                },

                tags,

                isFeatured: formData.isFeatured,

                metaTitle:
                    formData.metaTitle.trim(),

                metaDescription:
                    formData.metaDescription.trim(),

            };

            const imagesReady = performance.now();
            await onSubmit(payload, action);
            console.info("Blog submit timing (ms)", {
                images: Math.round(imagesReady - started),
                save: Math.round(performance.now() - imagesReady),
                total: Math.round(performance.now() - started),
            });

        } catch (error) {

            const message = getErrorMessage(
                error,
                "Unable to save the article."
            );

            // Show image-specific errors
            // inside respective sections.

            if (imageTask) {

                setImageError(
                    imageTask.kind,
                    imageTask.source,
                    message
                );

                scrollToImageSection(
                    imageTask.kind
                );

            } else {

                setValidationError(message);

            }

        } finally {

            setProcessing(false);

            requestInProgress.current = false;

        }

    };

    // ========================================
    // FORM UI
    // ========================================

    return (

        <form
            className="blog-form"
            onSubmit={handleSubmit}
        >

            <fieldset
                className="blog-form-fieldset"
                disabled={busy}
            >

                {/* ==============================
                    ARTICLE INFORMATION
                ============================== */}

                <section className="blog-form-card">

                    <SectionHeader
                        icon={Newspaper}
                        title="Article Information"
                        description="Enter the basic details of your article."
                    />

                    <div className="blog-form-grid">

                        <FormField
                            label="Article Title *"
                            fullWidth
                            required
                            maxLength={250}
                            placeholder="Enter article title"
                            value={formData.title}
                            onChange={(event) =>
                                updateField(
                                    "title",
                                    event.target.value
                                )
                            }
                        />

                        <FormField
                            label="Category *"
                            fullWidth
                            required
                            maxLength={100}
                            placeholder="e.g. Startup News, Funding, Technology"
                            value={formData.category}
                            onChange={(event) =>
                                updateField(
                                    "category",
                                    event.target.value
                                )
                            }
                        />

                    </div>

                </section>

                {/* ==============================
                    COVER IMAGE
                ============================== */}

                <section className="blog-form-card">

                    <SectionHeader
                        icon={ImagePlus}
                        title="Cover Image *"
                        description="Upload an image or enter an image URL. All aspect ratios are supported. The full image will remain visible without cropping."
                    />

                    <BlogImageField

                        kind="cover"

                        url={formData.coverImage}

                        file={coverFile}
                        upload={uploadState.cover}
                        onRetry={() => retryImage("cover", coverFile)}

                        disabled={busy}

                        error={imageErrors.cover}

                        onDismissError={() =>
                            clearImageError("cover")
                        }

                        onUrlChange={
                            handleCoverUrlChange
                        }

                        onFileChange={(file) =>
                            handleImageSelection(
                                file,
                                "cover"
                            )
                        }

                    />

                    <div className="blog-form-grid blog-image-extra-fields">

                        <FormField
                            label="Image Alt Text (Optional)"
                            placeholder="Describe the image"
                            maxLength={250}
                            value={formData.coverImageAlt}
                            onChange={(event) =>
                                updateField(
                                    "coverImageAlt",
                                    event.target.value
                                )
                            }
                        />

                        <FormField
                            label="Image Credit (Optional)"
                            placeholder="Photographer or source"
                            maxLength={250}
                            value={formData.coverImageCredit}
                            onChange={(event) =>
                                updateField(
                                    "coverImageCredit",
                                    event.target.value
                                )
                            }
                        />

                    </div>

                </section>

                {/* ==============================
                    ARTICLE EDITOR
                ============================== */}

                <section className="blog-form-card">

                    <BlogEditor

                        value={formData.content}

                        onChange={(html) =>
                            updateField("content", html)
                        }

                        disabled={busy}

                    />

                </section>

                {/* ==============================
                    ORIGINAL AUTHOR INFORMATION
                ============================== */}

                <section className="blog-form-card">

                    <SectionHeader
                        icon={UserRound}
                        title="Original Author Information"
                        description="Credit the original writer of the article."
                    />

                    <div className="blog-author-note">

                        <UserRound size={18} />

                        Enter the details of the original
                        writer, not the administrator
                        publishing the article.

                    </div>

                    <div className="blog-form-grid">

                        <FormField

                            label="Author Name * (Required to publish)"

                            placeholder="Enter original author's name"

                            maxLength={150}

                            value={formData.author.name}

                            onChange={(event) =>
                                updateAuthor(
                                    "name",
                                    event.target.value
                                )
                            }

                        />

                        <FormField

                            label="Company Name (Optional)"

                            placeholder="Enter company name"

                            maxLength={150}

                            value={formData.author.companyName}

                            onChange={(event) =>
                                updateAuthor(
                                    "companyName",
                                    event.target.value
                                )
                            }

                        />

                    </div>

                    <div className="blog-author-image-section">

                        <h3>
                            Author Profile Image (Optional)
                        </h3>

                        <BlogImageField

                            kind="author"

                            url={formData.author.photo}

                            file={authorFile}
                            upload={uploadState.author}
                            onRetry={() => retryImage("author", authorFile)}

                            disabled={busy}

                            error={imageErrors.author}

                            onDismissError={() =>
                                clearImageError("author")
                            }

                            onUrlChange={
                                handleAuthorUrlChange
                            }

                            onFileChange={(file) =>
                                handleImageSelection(
                                    file,
                                    "author"
                                )
                            }

                        />

                    </div>

                </section>

                {/* ==============================
                    TAGS AND SEO
                ============================== */}

                <section className="blog-form-card">

                    <SectionHeader
                        icon={Tags}
                        title="Additional Settings"
                        description="Organize your article and configure SEO."
                    />

                    <div className="blog-form-grid">

                        <FormField

                            label="Tags — separated by commas"

                            fullWidth

                            placeholder="Startups, India, Entrepreneurship"

                            value={tagsInput}

                            onChange={(event) =>
                                setTagsInput(
                                    event.target.value
                                )
                            }

                        />

                        <FormField

                            label="SEO Title (Optional)"

                            fullWidth

                            maxLength={250}

                            placeholder="Enter SEO title"

                            value={formData.metaTitle}

                            onChange={(event) =>
                                updateField(
                                    "metaTitle",
                                    event.target.value
                                )
                            }

                        />

                        <FormField

                            label="SEO Description (Optional)"

                            multiline

                            fullWidth

                            rows={3}

                            maxLength={320}

                            placeholder="Enter SEO description"

                            value={formData.metaDescription}

                            onChange={(event) =>
                                updateField(
                                    "metaDescription",
                                    event.target.value
                                )
                            }

                        />

                        <label className="blog-featured-option">

                            <input

                                type="checkbox"

                                checked={formData.isFeatured}

                                onChange={(event) =>
                                    updateField(
                                        "isFeatured",
                                        event.target.checked
                                    )
                                }

                            />

                            <div>

                                <strong>
                                    Featured Article
                                </strong>

                                <p>
                                    Mark this article for
                                    featured placement on PR Hub.
                                </p>

                            </div>

                        </label>

                    </div>

                </section>

                {/* ==============================
                    PROCESSING MESSAGE
                ============================== */}

                {(checkingImage || processing) && (

                    <div
                        className="blog-image-processing"
                        role="status"
                    >

                        <LoaderCircle
                            size={19}
                            className="blog-form-spin"
                        />

                        {checkingImage
                            ? "Validating image..."
                            : "Processing article and images..."}

                    </div>

                )}

                {/* ==============================
                    GENERAL FORM ERRORS
                ============================== */}

                {(validationError || error) && (

                    <div
                        className="blog-form-error"
                        role="alert"
                    >

                        <AlertCircle size={19} />

                        <span>
                            {validationError || error}
                        </span>

                    </div>

                )}

                {/* ==============================
                    FORM ACTIONS
                ============================== */}

                <div className="blog-form-actions">

                    <div className="blog-form-action-note">

                        <h3>

                            {isEditing
                                ? "Ready to update your article?"
                                : "Ready to save your article?"}

                        </h3>

                        <p>

                            {isPublished
                                ? "Save changes to your published article."
                                : isArchived
                                    ? "Save changes without publishing."
                                    : "Save as draft or publish directly to PR Hub."}

                        </p>

                    </div>

                    <div className="blog-form-action-buttons">

                        {!busy && (

                            <Link
                                to="/blogs"
                                className="blog-form-btn blog-form-cancel"
                            >
                                Cancel
                            </Link>

                        )}

                        {!isPublished && (

                            <button

                                type="submit"

                                value="draft"

                                className="blog-form-btn blog-form-draft"

                                disabled={busy}

                            >

                                {busy ? (

                                    <LoaderCircle
                                        size={17}
                                        className="blog-form-spin"
                                    />

                                ) : (

                                    <Save size={17} />

                                )}

                                {busy
                                    ? "Processing..."
                                    : isArchived
                                        ? "Save Changes"
                                        : "Save Draft"}

                            </button>

                        )}

                        {!isArchived && (

                            <button

                                type="submit"

                                value="published"

                                className="blog-form-btn blog-form-publish"

                                disabled={busy}

                            >

                                {busy ? (

                                    <LoaderCircle
                                        size={17}
                                        className="blog-form-spin"
                                    />

                                ) : isPublished ? (

                                    <Save size={17} />

                                ) : (

                                    <Send size={17} />

                                )}

                                {busy
                                    ? "Processing..."
                                    : isPublished
                                        ? "Save Changes"
                                        : "Publish Article"}

                            </button>

                        )}

                    </div>

                </div>

            </fieldset>

        </form>

    );

}

export default BlogForm;
