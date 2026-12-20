
import adminAPI from "./adminService";

// ========================================
// UPLOAD BLOG IMAGE
// ========================================

export const uploadBlogImage = async (
    file,
    kind,
    { signal, onUploadProgress } = {}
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
            signal,
            onUploadProgress,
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

// Each editor instance owns two independent slots. The promise always settles
// with a result, even if an upload fails before the user clicks Save.
export function createImageUploads(notify, send = uploadBlogImage) {
    const slots = new Map();

    function clear(kind, silent = false) {
        const old = slots.get(kind);
        slots.delete(kind);
        old?.controller.abort();
        if (!silent) notify(kind, null);
    }

    function start(kind, file, retry = false) {
        const old = slots.get(kind);
        if (old?.file === file && !(retry && old.failed)) return old.result;

        clear(kind, true);
        const controller = new AbortController();
        const job = { file, controller };
        slots.set(kind, job);
        const current = () => slots.get(kind) === job;
        const started = performance.now();
        notify(kind, { state: "sending", percent: null });

        job.result = (async () => {
            try {
                const url = await send(file, kind, {
                    signal: controller.signal,
                    onUploadProgress({ loaded, total }) {
                        if (!current() || job.finished || !total) return;
                        const percent = Math.min(100, Math.floor(loaded * 100 / total));
                        if (job.percent === percent) return;
                        job.percent = percent;
                        notify(kind, { state: "sending", percent });
                    },
                });
                job.finished = true;
                if (!current()) return { cancelled: true };
                notify(kind, { state: "ready" });
                console.info("Blog image upload (ms)", {
                    kind, duration: Math.round(performance.now() - started),
                });
                return { url };
            } catch (error) {
                job.finished = true;
                if (!current()) return { cancelled: true };
                job.failed = true;
                const message = error?.response?.data?.message ||
                    "Image upload failed. Retry or choose another image.";
                notify(kind, { state: "failed", message });
                return { error: new Error(message) };
            }
        })();
        return job.result;
    }

    async function resolve(kind, file) {
        const job = slots.get(kind);
        if (job?.file !== file) throw new Error("Select the image again.");
        const result = await job.result;
        if (slots.get(kind) !== job || result.cancelled) {
            throw new Error("Image changed. Check the selection and try again.");
        }
        if (result.error) throw result.error;
        return result.url;
    }

    return {
        start, resolve, clear,
        dispose() {
            for (const kind of slots.keys()) clear(kind, true);
        },
    };
}
