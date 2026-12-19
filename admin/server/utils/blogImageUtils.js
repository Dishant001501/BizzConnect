
const sharp = require("sharp");
const https = require("node:https");
const { Resolver } = require("node:dns").promises;
const ipaddr = require("ipaddr.js");

// ========================================
// IMAGE CONFIGURATION
// ========================================

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REMOTE_SIZE = 10 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 16000000;

const ALLOWED_FORMATS = [
    "jpeg",
    "png",
    "webp",
];

// ========================================
// VALIDATION ERROR
// ========================================

function badRequest(message) {

    const error = new Error(message);

    error.status = 400;

    throw error;

}

// ========================================
// VALIDATE ACTUAL IMAGE
// ========================================

async function inspectImage(buffer, kind) {

    if (!["cover", "author"].includes(kind)) {

        badRequest("Invalid image type");

    }

    if (!Buffer.isBuffer(buffer) || !buffer.length) {

        badRequest("Invalid image file");

    }

    let metadata;

    try {

        metadata = await sharp(buffer, {
            limitInputPixels: MAX_IMAGE_PIXELS,
            failOn: "warning",
        }).metadata();

    } catch {

        badRequest(
            "Invalid, corrupted or oversized image"
        );

    }

    // Validate actual image format.

    if (!ALLOWED_FORMATS.includes(metadata.format)) {

        badRequest(
            "Only JPG, PNG and WebP images are allowed"
        );

    }

    // Reject animated images.

    if ((metadata.pages || 1) > 1) {

        badRequest(
            "Animated images are not supported"
        );

    }

    // Validate image resolution.

    if (
        !metadata.width ||
        !metadata.height ||
        metadata.width * metadata.height >
            MAX_IMAGE_PIXELS
    ) {

        badRequest(
            "Image resolution is too large"
        );

    }

    // ====================================
    // ALL ASPECT RATIOS ARE ACCEPTED
    // ====================================

    // Landscape, portrait and square images
    // are supported.

    // No fixed dimension restriction.
    // No cropping.
    // No stretching.

    return metadata;

}

// ========================================
// PROCESS DEVICE IMAGE
// ========================================

async function prepareUploadedImage(buffer, kind) {

    if (!Buffer.isBuffer(buffer) || !buffer.length) {

        badRequest("Invalid image file");

    }

    if (buffer.length > MAX_FILE_SIZE) {

        badRequest(
            "Image size must not exceed 5 MB"
        );

    }

    await inspectImage(buffer, kind);

    try {

        // Correct image orientation.
        // Compress to WebP.
        // Preserve original image proportions.

        return await sharp(buffer, {
            limitInputPixels: MAX_IMAGE_PIXELS,
            failOn: "warning",
        })
            .rotate()
            .webp({
                quality: 90,
            })
            .toBuffer();

    } catch {

        badRequest(
            "Unable to process the selected image"
        );

    }

}

// ========================================
// VALIDATE PUBLIC IP ADDRESS
// ========================================

function isPublicAddress(address) {

    try {

        const ip = ipaddr.parse(address);

        if (ip.kind() !== "ipv4") {

            return false;

        }

        if (ip.range() !== "unicast") {

            return false;

        }

        const blockedRanges = [
            "192.0.0.0/24",
            "192.88.99.0/24",
        ];

        return !blockedRanges.some((range) => {

            const [network, prefix] =
                ipaddr.parseCIDR(range);

            return ip.match(network, prefix);

        });

    } catch {

        return false;

    }

}

// ========================================
// DOWNLOAD EXTERNAL IMAGE SAFELY
// ========================================

async function downloadExternalImage(value) {

    let url;

    try {

        url = new URL(value);

    } catch {

        badRequest("Invalid image URL");

    }

    if (
        url.protocol !== "https:" ||
        url.username ||
        url.password ||
        (url.port && url.port !== "443") ||
        ipaddr.isValid(
            url.hostname.replace(/^\[|\]$/g, "")
        )
    ) {

        badRequest(
            "Image must use a valid public HTTPS URL"
        );

    }

    const resolver = new Resolver({
        timeout: 2500,
        tries: 2,
    });

    let addresses;

    try {

        addresses = await resolver.resolve4(
            url.hostname
        );

    } catch {

        badRequest(
            "Unable to resolve image URL"
        );

    }

    if (
        !addresses.length ||
        addresses.some(
            (address) => !isPublicAddress(address)
        )
    ) {

        badRequest(
            "Private or restricted image URLs are not allowed"
        );

    }

    const address = addresses[0];

    return new Promise((resolve, reject) => {

        let timer;
        let completed = false;

        const finish = (error, result) => {

            if (completed) return;

            completed = true;

            clearTimeout(timer);

            if (error) {

                reject(error);

            } else {

                resolve(result);

            }

        };

        const fail = (message) => {

            const error = new Error(message);

            error.status = 400;

            finish(error);

        };

        const request = https.get(
            url,
            {
                agent: false,
                family: 4,
                autoSelectFamily: false,

                // Prevent DNS rebinding by connecting
                // only to the validated IP address.

                lookup: (
                    hostname,
                    options,
                    callback
                ) => {

                    if (options?.all) {

                        callback(null, [
                            {
                                address,
                                family: 4,
                            },
                        ]);

                    } else {

                        callback(null, address, 4);

                    }

                },

                headers: {

                    Accept:
                        "image/jpeg,image/png,image/webp",

                    "Accept-Encoding": "identity",

                },
            },

            (response) => {

                if (response.statusCode !== 200) {

                    fail(
                        "Use a direct HTTPS image URL without redirects"
                    );

                    response.destroy();

                    return;

                }

                const contentLength = Number(
                    response.headers["content-length"] || 0
                );

                if (contentLength > MAX_REMOTE_SIZE) {

                    fail(
                        "External image must not exceed 10 MB"
                    );

                    response.destroy();

                    return;

                }

                const chunks = [];

                let totalSize = 0;

                response.on("data", (chunk) => {

                    if (completed) return;

                    totalSize += chunk.length;

                    if (totalSize > MAX_REMOTE_SIZE) {

                        fail(
                            "External image must not exceed 10 MB"
                        );

                        response.destroy();

                        return;

                    }

                    chunks.push(chunk);

                });

                response.on("end", () => {

                    finish(
                        null,
                        Buffer.concat(chunks)
                    );

                });

                response.on("error", () => {

                    fail(
                        "Unable to download external image"
                    );

                });

                response.on("aborted", () => {

                    fail(
                        "External image download interrupted"
                    );

                });

            }
        );

        timer = setTimeout(() => {

            fail("External image request timed out");

            request.destroy();

        }, 10000);

        request.on("error", () => {

            fail(
                "Unable to connect to the image URL"
            );

        });

    });

}

// ========================================
// VALIDATE COVER IMAGE URL
// ========================================

async function validateCoverUrl(url) {

    if (!url) return;

    const buffer =
        await downloadExternalImage(url);

    // Validate format and resolution.
    // No fixed width or height requirement.

    await inspectImage(buffer, "cover");

    try {

        // Verify that the actual image
        // can be decoded successfully.

        await sharp(buffer, {
            limitInputPixels: MAX_IMAGE_PIXELS,
            failOn: "warning",
        }).stats();

    } catch {

        badRequest(
            "The cover image is corrupted or unreadable"
        );

    }

}

// ========================================
// EXPORT UTILITIES
// ========================================

module.exports = {

    MAX_FILE_SIZE,

    inspectImage,

    prepareUploadedImage,

    validateCoverUrl,

};
