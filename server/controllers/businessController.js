const mongoose = require("mongoose");
const Business = require("../models/Business");

// ==========================================
// ALLOWED BUSINESS FIELDS
// ==========================================

const editableFields = [
  "city",
  "shortDescription",
  "website",
  "instagramHandle",
  "logo",
  "phone",
];

// ==========================================
// PUBLIC BUSINESS FIELDS
// ==========================================

const publicFields = [
  "_id",
  "businessName",
  "businessType",
  "city",
  "shortDescription",
  "initials",
  "website",
  "instagramHandle",
  "logo",
  "views",
  "createdAt",
  "updatedAt",
];

// ==========================================
// PUBLIC BUSINESS VISIBILITY RULE
// ==========================================

// A business must be approved AND active
// before appearing anywhere publicly.

const publicBusinessFilter = {
  approvalStatus: "approved",
  isActive: true,
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

class RequestError extends Error {
  constructor(message) {
    super(message);
    this.name = "RequestError";
  }
}

// ==========================================
// HANDLE CONTROLLER ERRORS
// ==========================================

const handleError = (res, error) => {
  if (error instanceof RequestError) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  // Duplicate business listing

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "You have already listed your business",
    });
  }

  // Schema validation errors

  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map(
      (item) => item.message
    );

    return res.status(400).json({
      success: false,
      message: errors.join(", "),
    });
  }

  // Invalid MongoDB data

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid business data",
    });
  }

  console.error(
    "Business Controller Error:",
    error.name
  );

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

// ==========================================
// VALIDATE ALLOWED BUSINESS FIELDS
// ==========================================

const getBusinessData = (body) => {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new RequestError("Invalid request body");
  }

  const data = {};

  for (const field of Object.keys(body)) {
    if (!editableFields.includes(field)) {
      throw new RequestError(
        `${field} cannot be submitted or modified`
      );
    }

    if (typeof body[field] !== "string") {
      throw new RequestError(
        `${field} must be a string`
      );
    }

    data[field] = body[field].trim();
  }

  return data;
};

// ==========================================
// ESCAPE SEARCH REGEX
// ==========================================

const escapeRegex = (value) => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// ==========================================
// VALIDATE SEARCH AND FILTER PARAMETERS
// ==========================================

const getQueryText = (value, field) => {
  if (value === undefined) return "";

  if (
    typeof value !== "string" ||
    value.length > 100
  ) {
    throw new RequestError(
      `Invalid ${field} parameter`
    );
  }

  return value.trim();
};

// ==========================================
// FORMAT PUBLIC BUSINESS
// ==========================================

const formatPublicBusiness = (business) => {
  const data = business.toObject();

  const result = {};

  for (const field of publicFields) {
    result[field] = data[field];
  }

  return result;
};

// ==========================================
// FORMAT OWNER BUSINESS
// ==========================================

// Only the authenticated business owner
// receives private contact and approval details.

const formatOwnerBusiness = (business) => {
  const data = business.toObject();

  return {
    ...formatPublicBusiness(business),

    verificationContact: data.verificationContact,

    approvalStatus: data.approvalStatus,

    isActive: data.isActive,

    approvedAt: data.approvedAt || null,

    rejectionReason: data.rejectionReason || "",
  };
};

// ==========================================
// 1. CREATE BUSINESS
// POST /api/businesses
// ==========================================

const createBusiness = async (req, res) => {
  try {

    // Only business owners can create listings

    if (req.user?.role !== "businessOwner") {
      return res.status(403).json({
        success: false,
        message: "Only business owners can list a business",
      });
    }

    // Check whether owner already has a business

    const existingBusiness = await Business.findOne({
      owner: req.user._id,
    });

    if (existingBusiness) {
      return res.status(409).json({
        success: false,
        message: "You have already listed your business",
      });
    }

    // Check owner registration details

    if (
      !req.user.name ||
      !req.user.email ||
      !req.user.businessName ||
      !req.user.businessType
    ) {
      return res.status(400).json({
        success: false,
        message: "Business registration details are incomplete",
      });
    }

    const data = getBusinessData(req.body);

    // ======================================
    // CREATE BUSINESS WITH PENDING STATUS
    // ======================================

    const business = await Business.create({

      owner: req.user._id,

      // Business identity

      businessName: req.user.businessName,

      businessType: req.user.businessType,

      city: data.city,

      shortDescription: data.shortDescription,

      // Private verification contact

      verificationContact: {
        fullName: req.user.name,
        phone: data.phone,
        email: req.user.email,
      },

      // Optional links and logo

      website: data.website || "",

      instagramHandle: data.instagramHandle || "",

      logo: data.logo || "",

      // ====================================
      // ADMIN APPROVAL REQUIRED
      // ====================================

      approvalStatus: "pending",

      isActive: false,

      approvedBy: "",

      approvedAt: null,

      rejectionReason: "",

      views: 0,
    });

    return res.status(201).json({
      success: true,

      message:
        "Business submitted successfully. Pending admin approval.",

      business: formatOwnerBusiness(business),
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ==========================================
// 2. GET ALL PUBLIC BUSINESSES
// GET /api/businesses
// ==========================================

const getAllBusinesses = async (req, res) => {
  try {

    const {
      search,
      city,
      businessType,
      sort,
      page = "1",
      limit = "6",
    } = req.query;

    // ======================================
    // VALIDATE PAGINATION
    // ======================================

    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^\d+$/.test(page) ||
      !/^\d+$/.test(limit)
    ) {
      throw new RequestError(
        "Invalid pagination parameters"
      );
    }

    const pageNumber = Number(page);

    const pageSize = Number(limit);

    if (
      !Number.isSafeInteger(pageNumber) ||
      !Number.isSafeInteger(pageSize) ||
      pageNumber < 1 ||
      pageNumber > 10000 ||
      pageSize < 1 ||
      pageSize > 50
    ) {
      throw new RequestError("Invalid page or limit");
    }

    const skip = (pageNumber - 1) * pageSize;

    // ======================================
    // ONLY APPROVED AND ACTIVE BUSINESSES
    // ======================================

    const filter = {
      ...publicBusinessFilter,
    };

    // ======================================
    // SEARCH BUSINESSES
    // ======================================

    const searchText = getQueryText(
      search,
      "search"
    );

    if (searchText) {

      const searchRegex = new RegExp(
        escapeRegex(searchText),
        "i"
      );

      filter.$or = [
        { businessName: searchRegex },
        { shortDescription: searchRegex },
        { city: searchRegex },
        { businessType: searchRegex },
      ];
    }

    // ======================================
    // FILTER BY CITY
    // ======================================

    const cityText = getQueryText(city, "city");

    if (
      cityText &&
      !["all", "all cities"].includes(
        cityText.toLowerCase()
      )
    ) {
      filter.city = new RegExp(
        `^${escapeRegex(cityText)}$`,
        "i"
      );
    }

    // ======================================
    // FILTER BY BUSINESS TYPE
    // ======================================

    const typeText = getQueryText(
      businessType,
      "businessType"
    );

    if (
      typeText &&
      !["all", "all types"].includes(
        typeText.toLowerCase()
      )
    ) {
      filter.businessType = new RegExp(
        `^${escapeRegex(typeText)}$`,
        "i"
      );
    }

    // ======================================
    // SORTING OPTIONS
    // ======================================

    const sortOptions = {

      trending: {
        views: -1,
        createdAt: -1,
        _id: -1,
      },

      newest: {
        createdAt: -1,
        _id: -1,
      },

      oldest: {
        createdAt: 1,
        _id: 1,
      },

      name: {
        businessName: 1,
        _id: 1,
      },
    };

    const sortKey =
      getQueryText(sort, "sort").toLowerCase() ||
      "trending";

    if (!Object.hasOwn(sortOptions, sortKey)) {
      throw new RequestError(
        "Invalid sorting option"
      );
    }

    // ======================================
    // FETCH APPROVED PUBLIC BUSINESSES
    // ======================================

    const [businesses, totalBusinesses] =
      await Promise.all([

        Business.find(filter)
          .select(publicFields.join(" "))
          .sort(sortOptions[sortKey])
          .skip(skip)
          .limit(pageSize)
          .lean(),

        Business.countDocuments(filter),

      ]);

    const totalPages = Math.ceil(
      totalBusinesses / pageSize
    );

    return res.status(200).json({
      success: true,

      message: "Businesses fetched successfully",

      businesses,

      pagination: {
        currentPage: pageNumber,

        totalPages,

        totalBusinesses,

        limit: pageSize,

        hasNextPage: pageNumber < totalPages,

        hasPreviousPage: pageNumber > 1,
      },
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ==========================================
// 3. GET MY BUSINESS
// GET /api/businesses/my-business
// ==========================================

const getMyBusiness = async (req, res) => {
  try {

    if (req.user?.role !== "businessOwner") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // Owner can view their business regardless
    // of approval or active status.

    const business = await Business.findOne({
      owner: req.user._id,
    }).select("+verificationContact");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "You have not listed your business yet",
      });
    }

    return res.status(200).json({
      success: true,

      message: "Your business fetched successfully",

      business: formatOwnerBusiness(business),
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ==========================================
// 4. GET PUBLIC BUSINESS BY ID
// GET /api/businesses/:id
// ==========================================

const getBusinessById = async (req, res) => {
  try {

    const { id } = req.params;

    // Validate MongoDB ID

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID",
      });
    }

    // ======================================
    // ONLY APPROVED AND ACTIVE PROFILES
    // ======================================

    const business = await Business.findOneAndUpdate(
      {
        _id: id,

        ...publicBusinessFilter,
      },
      {
        $inc: {
          views: 1,
        },
      },
      {
        returnDocument: "after",

        timestamps: false,
      }
    )
      .select(publicFields.join(" "))
      .lean();

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    // ======================================
    // FIND APPROVED SIMILAR BUSINESSES
    // ======================================

    const similarBusinesses = await Business.find({
      _id: {
        $ne: business._id,
      },

      businessType: business.businessType,

      ...publicBusinessFilter,
    })
      .select(publicFields.join(" "))
      .sort({
        views: -1,
        createdAt: -1,
        _id: -1,
      })
      .limit(3)
      .lean();

    return res.status(200).json({
      success: true,

      message: "Business details fetched successfully",

      business,

      similarBusinesses,
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ==========================================
// 5. UPDATE OWN BUSINESS
// PUT /api/businesses/:id
// ==========================================

const updateBusiness = async (req, res) => {
  try {

    if (req.user?.role !== "businessOwner") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID",
      });
    }

    // Find only the logged-in owner's business

    const business = await Business.findOne({
      _id: id,

      owner: req.user._id,
    }).select("+verificationContact +owner");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found or access denied",
      });
    }

    const data = getBusinessData(req.body);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid business fields provided",
      });
    }

    // ======================================
    // UPDATE ALLOWED FIELDS ONLY
    // ======================================

    // Owners cannot change approvalStatus,
    // isActive or other admin-managed fields.

    for (const field of editableFields) {

      if (!Object.hasOwn(data, field)) continue;

      if (field === "phone") {

        business.set(
          "verificationContact.phone",
          data.phone
        );

      } else {

        business.set(field, data[field]);

      }
    }

    // Run schema validation before saving

    await business.save();

    return res.status(200).json({
      success: true,

      message: "Business updated successfully",

      business: formatOwnerBusiness(business),
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ==========================================
// 6. DELETE OWN BUSINESS
// DELETE /api/businesses/:id
// ==========================================

const deleteBusiness = async (req, res) => {
  try {

    if (req.user?.role !== "businessOwner") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID",
      });
    }

    // Delete only the owner's own business

    const business = await Business.findOneAndDelete({
      _id: id,

      owner: req.user._id,
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found or access denied",
      });
    }

    return res.status(200).json({
      success: true,

      message: "Business deleted successfully",
    });

  } catch (error) {
    return handleError(res, error);
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  createBusiness,
  getAllBusinesses,
  getMyBusiness,
  getBusinessById,
  updateBusiness,
  deleteBusiness,
};