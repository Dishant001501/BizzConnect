
import adminAPI from "./adminService";

// ========================================
// UPLOAD BLOG IMAGE
// ========================================

export const uploadBlogImage = async (
    file,
    kind
) => {

    // ====================================
    // VALIDATE SELECTED FILE
    // ====================================

    if (!(file instanceof File)) {

        throw new Error(
            "Please select a valid image file."
        );

    }

    if (file.size === 0) {

        throw new Error(
            "The selected image is empty."
        );

    }

    // ====================================
    // VALIDATE IMAGE TYPE
    // ====================================

    if (!["cover", "author"].includes(kind)) {

        throw new Error(
            "Invalid image type."
        );

    }

    // ====================================
    // PREPARE MULTIPART FORM DATA
    // ====================================

    const formData = new FormData();

    formData.append(
        "kind",
        kind
    );

    formData.append(
        "image",
        file,
        file.name
    );

    // ====================================
    // SEND IMAGE TO ADMIN BACKEND
    // ====================================

    const response = await adminAPI.post(

        "/blogs/images",

        formData,

        {
            // Additional time for image
            // processing and Cloudinary upload.

            timeout: 60000,
        }

    );

    // ====================================
    // VALIDATE SERVER RESPONSE
    // ====================================

    const data = response.data;

    if (
        !data?.success ||
        typeof data.url !== "string" ||
        !data.url.startsWith("https://")
    ) {

        throw new Error(

            data?.message ||
            "Image upload failed."

        );

    }

    // Return uploaded Cloudinary image URL.

    return data.url;

};
