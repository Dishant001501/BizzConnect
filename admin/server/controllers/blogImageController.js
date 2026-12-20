
const multer = require("multer");

const cloudinary = require("cloudinary").v2;

const {
    MAX_FILE_SIZE,
    prepareUploadedImage,
} = require("../utils/blogImageUtils");

// ========================================
// CLOUDINARY CONFIGURATION
// ========================================

cloudinary.config({
    secure: true,
});

// ========================================
// MULTER CONFIGURATION
// ========================================

const upload = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
        fields: 2,
        parts: 4,
        fieldSize: 100,
    },

    fileFilter: (req, file, callback) => {

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.mimetype)) {

            const error = new Error(
                "Only JPG, PNG and WebP images are allowed"
            );

            error.status = 400;

            return callback(error);

        }

        callback(null, true);

    },

}).single("image");

// ========================================
// RECEIVE DEVICE IMAGE
// ========================================

const receiveBlogImage = (req, res, next) => {

    upload(req, res, (error) => {

        if (!error) {

            return next();

        }

        if (error.code === "LIMIT_FILE_SIZE") {

            return res.status(413).json({

                success: false,

                message:
                    "Image size must not exceed 5 MB",

            });

        }

        return res.status(400).json({

            success: false,

            message:
                error.message ||
                "Invalid image upload",

        });

    });

};

// ========================================
// UPLOAD IMAGE TO CLOUDINARY
// ========================================

const uploadToCloudinary = (buffer, kind) => {

    return new Promise((resolve, reject) => {

        const stream =
            cloudinary.uploader.upload_stream(

                {
                    resource_type: "image",

                    folder:
                        kind === "cover"
                            ? "bizzconnect/blogs/covers"
                            : "bizzconnect/blogs/authors",

                    format: "webp",

                    unique_filename: true,

                    overwrite: false,

                    timeout: 30000,
                },

                (error, result) => {

                    if (error) {

                        return reject(error);

                    }

                    if (!result?.secure_url) {

                        return reject(
                            new Error(
                                "Image URL was not returned"
                            )
                        );

                    }

                    resolve(result);

                }

            );

        stream.on("error", reject);

        stream.end(buffer);

    });

};

// ========================================
// BLOG IMAGE UPLOAD CONTROLLER
// ========================================

const uploadBlogImage = async (req, res) => {

    try {

        const { kind } = req.body || {};

        // ====================================
        // VALIDATE IMAGE KIND
        // ====================================

        if (!["cover", "author"].includes(kind)) {

            return res.status(400).json({

                success: false,

                message:
                    "Image kind must be cover or author",

            });

        }

        // ====================================
        // CHECK IMAGE FILE
        // ====================================

        if (!req.file?.buffer) {

            return res.status(400).json({

                success: false,

                message: "Please select an image",

            });

        }

        // ====================================
        // VALIDATE AND PROCESS IMAGE
        // ====================================

        const start = performance.now();
        const processedImage =
            await prepareUploadedImage(
                req.file.buffer,
                kind
            );

        // ====================================
        // CHECK CLOUDINARY CONFIGURATION
        // ====================================

        const config = cloudinary.config();

        if (
            !config.cloud_name ||
            !config.api_key ||
            !config.api_secret
        ) {

            return res.status(503).json({

                success: false,

                message:
                    "Image storage is not configured",

            });

        }

        // ====================================
        // UPLOAD VALIDATED IMAGE
        // ====================================

        const ready = performance.now();
        const result = await uploadToCloudinary(
            processedImage,
            kind
        );

        // ====================================
        // RETURN UPLOADED IMAGE INFORMATION
        // ====================================

        console.info("Blog image timing (ms)", {
            kind,
            processing: Math.round(ready - start),
            cloudinary: Math.round(performance.now() - ready),
        });

        return res.status(201).json({

            success: true,

            message:
                "Image uploaded successfully",

            url: result.secure_url,

            publicId: result.public_id,

            width: result.width,

            height: result.height,

            format: result.format,

        });

    } catch (error) {

        if (error.status === 400) {

            return res.status(400).json({

                success: false,

                message: error.message,

            });

        }

        console.error(
            "Blog image upload failed:",
            error.name
        );

        return res.status(502).json({

            success: false,

            message:
                "Unable to upload image to cloud storage",

        });

    }

};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {

    receiveBlogImage,

    uploadBlogImage,

};
