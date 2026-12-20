
import adminAPI from "./adminService";

// ========================================
// 1. GET ALL BLOGS
// ========================================

export const getBlogs = async (
    params = {},
    signal
) => {

    const response = await adminAPI.get(
        "/blogs",
        {
            params,
            signal,
        }
    );

    return response.data;

};

// ========================================
// 2. GET SINGLE BLOG
// ========================================

export const getBlogById = async (
    blogId,
    signal
) => {

    const response = await adminAPI.get(
        `/blogs/${blogId}`,
        {
            signal,
        }
    );

    return response.data;

};

// ========================================
// 3. CREATE OR DIRECTLY PUBLISH BLOG
// ========================================

export const createBlog = async (
    blogData,
    status = "draft",
    compact = false
) => {

    const response = await adminAPI.post(

        "/blogs",

        blogData,

        {
            params: {
                status,
                compact: compact ? "1" : undefined,
            },

            timeout: 30000,
        }

    );

    return response.data;

};

// ========================================
// 4. UPDATE EXISTING BLOG
// ========================================

export const updateBlog = async (
    blogId,
    blogData,
    publish = false
) => {

    const response = await adminAPI.put(

        `/blogs/${blogId}`,

        blogData,

        {
            params: publish ? { publish: "1", compact: "1" } : undefined,
            timeout: 30000,
        }

    );

    return response.data;

};

// ========================================
// 5. UPDATE BLOG STATUS
// ========================================

export const updateBlogStatus = async (
    blogId,
    status
) => {

    const response = await adminAPI.patch(

        `/blogs/${blogId}/status`,

        {
            status,
        },

        {
            timeout: 30000,
        }

    );

    return response.data;

};

// ========================================
// 6. PUBLISH EXISTING DRAFT
// ========================================

export const publishBlog = async (blogId) => {

    return updateBlogStatus(
        blogId,
        "published"
    );

};

// ========================================
// 7. UNPUBLISH BLOG
// ========================================

export const unpublishBlog = async (blogId) => {

    return updateBlogStatus(
        blogId,
        "draft"
    );

};

// ========================================
// 8. ARCHIVE BLOG
// ========================================

export const archiveBlog = async (blogId) => {

    return updateBlogStatus(
        blogId,
        "archived"
    );

};

// ========================================
// 9. DELETE BLOG
// ========================================

export const deleteBlog = async (blogId) => {

    const response = await adminAPI.delete(
        `/blogs/${blogId}`
    );

    return response.data;

};
