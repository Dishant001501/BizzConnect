import adminAPI from "./adminService";

// ========================================
// GET ALL BUSINESSES
// ========================================

export const getBusinesses = async (params = {}, signal) => {

    const response = await adminAPI.get("/businesses", {
        params,
        signal,
    });

    return response.data;
};

// ========================================
// GET SINGLE BUSINESS DETAILS
// ========================================

export const getBusinessById = async (businessId) => {

    const response = await adminAPI.get(
        `/businesses/${businessId}`
    );

    return response.data;
};

// ========================================
// UPDATE BUSINESS DETAILS
// ========================================

export const updateBusiness = async (businessId, businessData) => {

    const response = await adminAPI.put(
        `/businesses/${businessId}`,
        businessData
    );

    return response.data;
};

// ========================================
// APPROVE BUSINESS
// ========================================

export const approveBusiness = async (businessId) => {

    const response = await adminAPI.patch(
        `/businesses/${businessId}/approve`
    );

    return response.data;
};

// ========================================
// REJECT BUSINESS
// ========================================

export const rejectBusiness = async (businessId, rejectionData) => {

    const response = await adminAPI.patch(
        `/businesses/${businessId}/reject`,
        rejectionData
    );

    return response.data;
};

// ========================================
// ACTIVATE / DEACTIVATE BUSINESS
// ========================================

export const updateBusinessStatus = async (businessId, isActive) => {

    const response = await adminAPI.patch(
        `/businesses/${businessId}/status`,
        {
            isActive,
        }
    );

    return response.data;
};

// ========================================
// DELETE BUSINESS
// ========================================

export const deleteBusiness = async (businessId) => {

    const response = await adminAPI.delete(
        `/businesses/${businessId}`
    );

    return response.data;
};