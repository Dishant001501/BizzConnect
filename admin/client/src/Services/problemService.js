import adminAPI from "./adminService";

// ========================================
// 1. GET ALL PROBLEMS
// ========================================

export const getProblems = async (params = {}, signal) => {

    const response = await adminAPI.get("/problems", {
        params,
        signal,
    });

    return response.data;
};

// ========================================
// 2. GET SINGLE PROBLEM DETAILS
// ========================================

export const getProblemById = async (problemId) => {

    const response = await adminAPI.get(
        `/problems/${problemId}`
    );

    return response.data;
};

// ========================================
// 3. APPROVE PROBLEM
// ========================================

export const approveProblem = async (problemId) => {

    const response = await adminAPI.patch(
        `/problems/${problemId}/approve`
    );

    return response.data;
};

// ========================================
// 4. REJECT PROBLEM
// ========================================

export const rejectProblem = async (
    problemId,
    rejectionData
) => {

    const response = await adminAPI.patch(
        `/problems/${problemId}/reject`,
        rejectionData
    );

    return response.data;
};

// ========================================
// 5. ACTIVATE / DEACTIVATE PROBLEM
// ========================================

export const updateProblemStatus = async (
    problemId,
    isActive
) => {

    const response = await adminAPI.patch(
        `/problems/${problemId}/status`,
        {
            isActive,
        }
    );

    return response.data;
};

// ========================================
// 6. DELETE PROBLEM
// ========================================

export const deleteProblem = async (problemId) => {

    const response = await adminAPI.delete(
        `/problems/${problemId}`
    );

    return response.data;
};