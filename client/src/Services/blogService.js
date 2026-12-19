
const API_URL = (
    import.meta.env.VITE_BLOG_API_URL ||
    "http://localhost:5000/api/blogs"
).replace(/\/+$/, "");

// ========================================
// COMMON BLOG API REQUEST
// ========================================

const apiRequest = async (
    endpoint = "",
    signal
) => {

    let response;

    try {

        response = await fetch(
            `${API_URL}${endpoint}`,
            {
                method: "GET",

                headers: {
                    Accept: "application/json",
                },

                // Always request fresh blog data.

                cache: "no-store",

                signal,
            }
        );

    } catch (error) {

        if (error.name === "AbortError") {

            throw error;

        }

        throw new Error(
            "Unable to connect to the blog server."
        );

    }

    const data = await response
        .json()
        .catch(() => null);

    if (
        !response.ok ||
        !data ||
        data.success === false
    ) {

        const error = new Error(

            data?.message ||
            "Unable to fetch articles."

        );

        error.status = response.status;

        throw error;

    }

    return data;

};

// ========================================
// GET PUBLISHED BLOGS
// ========================================

export const getPublishedBlogs = async ({
    page = 1,
    limit = 12,
    search = "",
    category = "",
    signal,
} = {}) => {

    const params = new URLSearchParams();

    params.set("page", String(page));

    params.set("limit", String(limit));

    if (search.trim()) {

        params.set(
            "search",
            search.trim()
        );

    }

    if (
        category &&
        category !== "All"
    ) {

        params.set(
            "category",
            category
        );

    }

    return apiRequest(
        `?${params.toString()}`,
        signal
    );

};

// ========================================
// GET ALL PUBLISHED BLOGS
// ========================================

export const getAllPublishedBlogs = async (
    signal
) => {

    const firstPage = await getPublishedBlogs({

        page: 1,

        limit: 12,

        signal,

    });

    const blogs = [
        ...(firstPage.blogs || []),
    ];

    const totalPages =
        firstPage.pagination?.totalPages || 1;

    // Fetch the remaining pages.

    for (
        let page = 2;
        page <= totalPages;
        page++
    ) {

        const response =
            await getPublishedBlogs({

                page,

                limit: 12,

                signal,

            });

        blogs.push(
            ...(response.blogs || [])
        );

    }

    // Remove duplicate articles.

    return Array.from(

        new Map(

            blogs.map((blog) => [
                blog._id,
                blog,
            ])

        ).values()

    );

};

// ========================================
// GET SINGLE BLOG BY SLUG
// ========================================

export const getBlogBySlug = async (
    slug,
    signal
) => {

    return apiRequest(

        `/${encodeURIComponent(slug)}`,

        signal

    );

};
