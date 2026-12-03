// Business API Base URL
const API_URL = (
  import.meta.env.VITE_BUSINESS_API_URL ||
  "http://localhost:5000/api/businesses"
).replace(/\/+$/, "");

// ========================================
// COMMON API REQUEST HANDLER
// ========================================

const apiRequest = async (
  endpoint = "",
  method = "GET",
  body = null,
  token = null
) => {
  const headers = {
    Accept: "application/json",
  };

  if (body !== null) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (body !== null) {
    options.body = JSON.stringify(body);
  }

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, options);
  } catch {
    throw new Error(
      "Unable to connect to the server. Please try again."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || !data || data.success === false) {
    const error = new Error(
      data?.message || "Something went wrong. Please try again."
    );

    error.status = response.status;

    throw error;
  }

  return data;
};

// ========================================
// GET ALL BUSINESSES
// ========================================

export const getAllBusinesses = async ({
  search = "",
  city = "",
  businessType = "",
  sort = "trending",
  page = 1,
  limit = 6,
} = {}) => {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (city && city.toLowerCase() !== "all") {
    params.set("city", city);
  }

  if (businessType && businessType.toLowerCase() !== "all") {
    params.set("businessType", businessType);
  }

  params.set("sort", sort);
  params.set("page", String(page));
  params.set("limit", String(limit));

  return apiRequest(`?${params.toString()}`);
};

// ========================================
// GET BUSINESS BY ID
// ========================================

export const getBusinessById = async (businessId) => {
  return apiRequest(`/${encodeURIComponent(businessId)}`);
};

// ========================================
// GET MY BUSINESS
// ========================================

export const getMyBusiness = async (token) => {
  return apiRequest("/my-business", "GET", null, token);
};

// ========================================
// CREATE BUSINESS
// ========================================

export const createBusiness = async (businessData, token) => {
  return apiRequest("", "POST", businessData, token);
};

// ========================================
// UPDATE BUSINESS
// ========================================

export const updateBusiness = async (
  businessId,
  businessData,
  token
) => {
  return apiRequest(
    `/${encodeURIComponent(businessId)}`,
    "PUT",
    businessData,
    token
  );
};

// ========================================
// DELETE BUSINESS
// ========================================

export const deleteBusiness = async (businessId, token) => {
  return apiRequest(
    `/${encodeURIComponent(businessId)}`,
    "DELETE",
    null,
    token
  );
};