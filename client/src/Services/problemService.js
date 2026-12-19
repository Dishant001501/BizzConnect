const API_URL = (
    import.meta.env.VITE_PROBLEM_API_URL ||
    "http://localhost:5000/api/problems"
).replace(/\/+$/, "");

// ==========================================
// COMMON API REQUEST HANDLER
// ==========================================

const apiRequest = async (url, options = {}) => {
    try {

        const response = await fetch(url, {
            ...options,
            cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || data.success === false) {

            const error = new Error(
                data.message || "Something went wrong"
            );

            error.status = response.status;

            throw error;

        }

        return data;

    } catch (error) {

        console.error(
            "Problem API Error:",
            error.message
        );

        throw error;

    }
};

// ==========================================
// GET TOP 10 MOST LIKED PROBLEMS
// ==========================================

export const getTopProblems = async () => {

    return apiRequest(`${API_URL}/top`);

};

// ==========================================
// GET ALL PROBLEMS
// CATEGORY FILTERING + PAGINATION
// ==========================================

export const getAllProblems = async (
    page = 1,
    limit = 8,
    categories = []
) => {

    const params = new URLSearchParams();

    params.append("page", page);

    params.append("limit", limit);

    // Add selected categories

    if (categories.length > 0) {

        params.append(
            "category",
            categories.join(",")
        );

    }

    return apiRequest(
        `${API_URL}?${params.toString()}`
    );

};

// ==========================================
// GET CATEGORY COUNTS
// ==========================================

export const getCategoryCounts = async () => {

    return apiRequest(
        `${API_URL}/category-counts`
    );

};

// ==========================================
// GET CURRENT USER'S LIKED PROBLEMS
// ==========================================

export const getMyLikedProblems = async (token) => {

    if (!token) {

        throw new Error("Please login first");

    }

    return apiRequest(

        `${API_URL}/my-likes`,

        {
            method: "GET",

            headers: {
                Authorization: `Bearer ${token}`,
            },
        }

    );

};

// ==========================================
// LIKE PROBLEM
// ==========================================

export const likeProblem = async (
    problemId,
    token
) => {

    if (!token) {

        throw new Error("Please login first");

    }

    return apiRequest(

        `${API_URL}/${problemId}/like`,

        {
            method: "PUT",

            headers: {
                Authorization: `Bearer ${token}`,
            },
        }

    );

};

// ==========================================
// UNLIKE PROBLEM
// ==========================================

export const unlikeProblem = async (
    problemId,
    token
) => {

    if (!token) {

        throw new Error("Please login first");

    }

    return apiRequest(

        `${API_URL}/${problemId}/like`,

        {
            method: "DELETE",

            headers: {
                Authorization: `Bearer ${token}`,
            },
        }

    );

};

// ==========================================
// CREATE NEW PROBLEM
// ==========================================

export const createProblem = async (
    problemData,
    token
) => {

    if (!token) {

        throw new Error("Please login first");

    }

    return apiRequest(

        API_URL,

        {
            method: "POST",

            headers: {

                "Content-Type": "application/json",

                Authorization: `Bearer ${token}`,

            },

            body: JSON.stringify(problemData),

        }

    );

};