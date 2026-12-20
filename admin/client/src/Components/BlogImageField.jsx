
import { useEffect, useState } from "react";

import {
    ImagePlus,
    AlertCircle,
} from "lucide-react";

// ========================================
// IMAGE CONFIGURATION
// ========================================

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const MAX_IMAGE_PIXELS = 16000000;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

// ========================================
// VALIDATE HTTPS IMAGE URL
// ========================================

export function isHttpsImageUrl(value) {

    try {

        const url = new URL(value.trim());

        return (
            url.protocol === "https:" &&
            Boolean(url.hostname) &&
            !url.username &&
            !url.password
        );

    } catch {

        return false;

    }

}

// ========================================
// GET ACTUAL IMAGE DIMENSIONS
// ========================================

function getImageDimensions(source) {

    return new Promise((resolve, reject) => {

        const image = new Image();

        const timer = setTimeout(() => {

            image.onload = null;
            image.onerror = null;

            reject(
                new Error("Image loading timed out.")
            );

            image.src = "";

        }, 10000);

        image.onload = () => {

            clearTimeout(timer);

            resolve({
                width: image.naturalWidth,
                height: image.naturalHeight,
            });

        };

        image.onerror = () => {

            clearTimeout(timer);

            reject(
                new Error(
                    "Unable to load the image. Please select a valid image or use a direct HTTPS image URL."
                )
            );

        };

        image.src = source;

    });

}

// ========================================
// VALIDATE IMAGE FILE OR URL
// ========================================

export async function validateBlogImage(
    source,
    kind
) {

    if (!["cover", "author"].includes(kind)) {

        throw new Error("Invalid image type.");

    }

    if (!source) return null;

    const isFile = source instanceof File;

    let imageUrl = "";

    // ====================================
    // VALIDATE DEVICE IMAGE
    // ====================================

    if (isFile) {

        if (!ALLOWED_TYPES.includes(source.type)) {

            throw new Error(
                "Unsupported image format. Only JPG, PNG and WebP images are allowed."
            );

        }

        if (source.size === 0) {

            throw new Error(
                "The selected image is empty."
            );

        }

        if (source.size > MAX_FILE_SIZE) {

            const selectedSize = (
                source.size / 1024 / 1024
            ).toFixed(2);

            throw new Error(
                `Image size must not exceed 5 MB. Selected image is ${selectedSize} MB.`
            );

        }

        imageUrl = URL.createObjectURL(source);

    } else {

        // ====================================
        // VALIDATE IMAGE URL
        // ====================================

        if (!isHttpsImageUrl(source)) {

            throw new Error(
                "Enter a valid HTTPS image URL."
            );

        }

        imageUrl = source.trim();

    }

    try {

        const dimensions =
            await getImageDimensions(imageUrl);

        if (
            !dimensions.width ||
            !dimensions.height
        ) {

            throw new Error(
                "Unable to read image dimensions."
            );

        }

        // ====================================
        // MAXIMUM IMAGE RESOLUTION
        // ====================================

        if (
            dimensions.width *
            dimensions.height >
            MAX_IMAGE_PIXELS
        ) {

            throw new Error(
                "Image resolution is too large. Maximum supported resolution is 16 megapixels."
            );

        }

        // ====================================
        // FLEXIBLE IMAGE DIMENSIONS
        // ====================================

        // Landscape, portrait and square
        // images are supported.
        //
        // No fixed width or height restriction.

        return dimensions;

    } finally {

        if (isFile) {

            URL.revokeObjectURL(imageUrl);

        }

    }

}

// ========================================
// REUSABLE IMAGE ERROR COMPONENT
// ========================================

function ImageError({
    id,
    error,
    disabled,
    hasImage,
    onDismiss,
    required = false,
}) {

    if (!error?.message) {

        return null;

    }

    return (

        <div className="blog-image-error">

            <div
                className="blog-image-error-message"
                id={id}
                role="alert"
            >

                <AlertCircle
                    size={19}
                    aria-hidden="true"
                />

                <div className="blog-image-error-content">

                    <strong>
                        {error.rejectedSelection
                            ? "Invalid image selected"
                            : "Image error"}
                    </strong>

                    <span>
                        {error.message}
                    </span>

                    {error.rejectedSelection && (

                        <small>
                            {hasImage
                                ? "Your previous image selection has been retained."
                                : "The selected image has not been added."}
                        </small>

                    )}

                </div>

            </div>

            {error.rejectedSelection &&
                (!required || hasImage) && (

                    <button
                        type="button"
                        className="blog-image-dismiss-error"
                        disabled={disabled}
                        onClick={onDismiss}
                    >
                        {hasImage
                            ? "Keep previous image"
                            : "Continue without image"}
                    </button>

                )}

        </div>

    );

}

// ========================================
// MAIN IMAGE FIELD COMPONENT
// ========================================

function BlogImageField({
    kind = "cover",
    url = "",
    file = null,
    onUrlChange,
    onFileChange,
    upload,
    onRetry,
    disabled = false,
    error = null,
    onDismissError,
}) {

    const [localPreview, setLocalPreview] =
        useState("");

    const [failedPreview, setFailedPreview] =
        useState("");

    const isCover = kind === "cover";

    const hasImage = Boolean(
        file || url.trim()
    );

    const fileError =
        error?.source === "file"
            ? error
            : null;

    const urlError =
        error?.source === "url"
            ? error
            : null;

    const fileErrorId =
        `blog-image-${kind}-file-error`;

    const urlErrorId =
        `blog-image-${kind}-url-error`;

    // ========================================
    // DEVICE IMAGE PREVIEW
    // ========================================

    useEffect(() => {

        if (!file) {

            setLocalPreview("");

            return;

        }

        const objectUrl =
            URL.createObjectURL(file);

        setLocalPreview(objectUrl);

        return () => {

            URL.revokeObjectURL(objectUrl);

        };

    }, [file]);

    // ========================================
    // IMAGE PREVIEW SOURCE
    // ========================================

    const preview = file
        ? localPreview
        : isHttpsImageUrl(url)
            ? url.trim()
            : "";

    const canShowPreview =
        Boolean(preview) &&
        failedPreview !== preview;

    // ========================================
    // COMPONENT UI
    // ========================================

    return (

        <div
            id={`blog-image-${kind}`}

            className={`blog-image-field ${
                isCover
                    ? "blog-image-field-cover"
                    : "blog-image-field-author"
            } ${
                error
                    ? "blog-image-field-invalid"
                    : ""
            }`}
        >

            {/* =================================
                IMAGE PREVIEW
            ================================= */}

            <div
                className={`blog-image-preview ${
                    isCover
                        ? "blog-image-preview-cover"
                        : "blog-image-preview-author"
                }`}
            >

                {canShowPreview ? (

                    <>

                        {/* =========================
                            BLURRED BACKGROUND
                        ========================= */}

                        {isCover && (

                            <img
                                key={`background-${preview}`}

                                src={preview}

                                alt=""

                                aria-hidden="true"

                                className="blog-image-preview-background"

                                draggable={false}
                            />

                        )}

                        {/* =========================
                            ORIGINAL FULL IMAGE
                        ========================= */}

                        <img
                            key={preview}

                            src={preview}

                            className="blog-image-preview-original"

                            alt={
                                isCover
                                    ? "Cover image preview"
                                    : "Author photo preview"
                            }

                            draggable={false}

                            onError={() =>
                                setFailedPreview(preview)
                            }
                        />

                    </>

                ) : (

                    /* =============================
                       EMPTY OR FAILED PREVIEW
                    ============================= */

                    <div className="blog-image-placeholder">

                        <ImagePlus size={30} />

                        <strong>
                            {preview &&
                            failedPreview === preview
                                ? "Unable to preview image"
                                : isCover
                                    ? "No cover image"
                                    : "No author photo"}
                        </strong>

                        <span>
                            {isCover
                                ? "Required"
                                : "Optional"}
                        </span>

                    </div>

                )}

            </div>

            {/* =================================
                DEVICE UPLOAD CONTROLS
            ================================= */}

            <div className="blog-image-controls">

                <label className="blog-image-browse">

                    <ImagePlus size={17} />

                    <span>Browse Image</span>

                    <input
                        type="file"

                        accept="image/jpeg,image/png,image/webp"

                        disabled={disabled}

                        aria-invalid={Boolean(fileError)}

                        aria-describedby={
                            fileError
                                ? fileErrorId
                                : undefined
                        }

                        onChange={(event) => {

                            const selectedFile =
                                event.target.files?.[0];

                            // Allow the same image
                            // to be selected again.

                            event.target.value = "";

                            if (selectedFile) {

                                setFailedPreview("");

                                onFileChange(selectedFile);

                            }

                        }}
                    />

                </label>

                {/* SELECTED FILE NAME */}

                {file && (

                    <span className="blog-image-filename">
                        {file.name}
                    </span>

                )}

                {/* REMOVE IMAGE BUTTON */}

                {hasImage && (

                    <button
                        type="button"

                        className="blog-image-remove"

                        disabled={disabled}

                        onClick={() => {

                            setFailedPreview("");

                            onFileChange(null);

                        }}
                    >
                        Remove Image
                    </button>

                )}

            </div>

            {file && upload && (
                <div role="status" aria-live="polite" style={{
                    display: "flex", alignItems: "center", flexWrap: "wrap",
                    gap: 8, marginTop: 8, fontSize: 13, fontWeight: 600,
                }}>
                    {upload.state === "sending" && (
                        <>
                            <progress
                                aria-label={isCover ? "Cover upload" : "Author photo upload"}
                                max={100}
                                value={upload.percent === 100 ? undefined : upload.percent ?? undefined}
                                style={{ accentColor: "#568516", width: 112 }}
                            />
                            {upload.percent === 100
                                ? "Processing image…"
                                : upload.percent == null ? "Uploading…" : `Uploading ${upload.percent}%`}
                        </>
                    )}
                    {upload.state === "ready" && (
                        <span style={{ color: "#36731e" }}>✓ Uploaded</span>
                    )}
                    {upload.state === "failed" && (
                        <>
                            <span style={{ color: "#ac2828" }}>{upload.message}</span>
                            <button type="button" disabled={disabled} onClick={onRetry}
                                style={{ padding: "7px 12px", background: "#b7ff55",
                                    color: "#171717", borderRadius: 6, border: 0,
                                    cursor: disabled ? "wait" : "pointer" }}>
                                Retry upload
                            </button>
                        </>
                    )}
                </div>
            )}

            {/* =================================
                DEVICE IMAGE ERROR
            ================================= */}

            <ImageError
                id={fileErrorId}

                error={fileError}

                disabled={disabled}

                hasImage={hasImage}

                onDismiss={onDismissError}

                required={isCover}
            />

            {/* =================================
                IMAGE REQUIREMENTS
            ================================= */}

            <div className="blog-image-requirements">

                {isCover && (

                    <strong>
                        All image aspect ratios supported
                    </strong>

                )}

                <span>
                    Files upload when selected, before you save the article.
                </span>

                <span>
                    JPG, PNG or WebP · Maximum 5 MB
                    for device uploads
                </span>

                <span>
                    Maximum resolution: 16 megapixels.
                </span>

                {isCover && (

                    <span>
                        Landscape, portrait and square
                        images are accepted.
                    </span>

                )}

                {isCover && (

                    <span>
                        Full cover image visible without
                        cropping or stretching.
                    </span>

                )}

                {isCover && (

                    <span>
                        Remaining space is filled with
                        a blurred image background.
                    </span>

                )}

            </div>

            {/* =================================
                OR DIVIDER
            ================================= */}

            <div className="blog-image-divider">

                <span>OR</span>

            </div>

            {/* =================================
                IMAGE URL FIELD
            ================================= */}

            <label className="blog-form-field">

                <span>
                    {isCover
                        ? "Cover Image URL (If not uploading)"
                        : "Author Profile Image URL (Optional)"}
                </span>

                <input
                    type="text"

                    inputMode="url"

                    autoComplete="off"

                    maxLength={2048}

                    placeholder="https://example.com/image.jpg"

                    value={url}

                    disabled={disabled}

                    className={
                        urlError
                            ? "blog-image-url-invalid"
                            : ""
                    }

                    aria-invalid={Boolean(urlError)}

                    aria-describedby={
                        urlError
                            ? urlErrorId
                            : undefined
                    }

                    onChange={(event) => {

                        setFailedPreview("");

                        onUrlChange(event.target.value);

                    }}
                />

            </label>

            {/* =================================
                IMAGE URL ERROR
            ================================= */}

            <ImageError
                id={urlErrorId}

                error={urlError}

                disabled={disabled}

                hasImage={hasImage}

                onDismiss={onDismissError}

                required={isCover}
            />

        </div>

    );

}

export default BlogImageField;
