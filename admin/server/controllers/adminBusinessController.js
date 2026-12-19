const Business = require("../models/Business");

// ========================================
// HELPER FUNCTIONS
// ========================================

// Validate MongoDB business ID

const isValidBusinessId = (id) => {
    return /^[a-fA-F0-9]{24}$/.test(id);
};

// Escape special characters in search

const escapeRegex = (value) => {
    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );
};

// ========================================
// NORMALIZE BUSINESS APPROVAL STATUS
// ========================================

// Missing or invalid approval status
// must never be treated as approved.

const formatBusiness = (business) => {

    const validStatuses = [
        "pending",
        "approved",
        "rejected",
    ];

    const approvalStatus = validStatuses.includes(
        business.approvalStatus
    )
        ? business.approvalStatus
        : "pending";

    return {
        ...business,

        approvalStatus,

        isActive:
            approvalStatus === "approved" &&
            business.isActive === true,

        approvedAt: business.approvedAt || null,

        rejectionReason: business.rejectionReason || "",
    };
};

// ========================================
// 1. GET ALL BUSINESSES
// ========================================

const getAllBusinesses = async (req, res) => {
    try {

        const {
            search = "",
            status = "all",
            page = "1",
            limit = "10",
        } = req.query;

        // ====================================
        // VALIDATE QUERY PARAMETERS
        // ====================================

        const allowedStatuses = [
            "all",
            "pending",
            "approved",
            "rejected",
            "inactive",
        ];

        if (
            typeof search !== "string" ||
            search.length > 100 ||
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid search or status filter",
            });
        }

        // ====================================
        // PAGINATION
        // ====================================

        const pageNumber = Number(page);

        const pageLimit = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            pageNumber < 1 ||
            pageNumber > 100000 ||
            !Number.isInteger(pageLimit) ||
            pageLimit < 1 ||
            pageLimit > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters",
            });
        }

        const skip = (pageNumber - 1) * pageLimit;

        const conditions = [];

        // ====================================
        // SEARCH FILTER
        // ====================================

        if (search.trim()) {

            const safeSearch = escapeRegex(
                search.trim()
            );

            const searchRegex = new RegExp(
                safeSearch,
                "i"
            );

            conditions.push({
                $or: [
                    { businessName: searchRegex },
                    { city: searchRegex },
                    { businessType: searchRegex },
                ],
            });

        }

        // ====================================
        // PENDING BUSINESSES
        // ====================================

        // Includes missing approval status
        // from older database records.

        if (status === "pending") {

            conditions.push({
                approvalStatus: {
                    $nin: ["approved", "rejected"],
                },
            });

        }

        // ====================================
        // APPROVED BUSINESSES
        // ====================================

        // Only explicitly approved and active
        // businesses are included.

        if (status === "approved") {

            conditions.push({
                approvalStatus: "approved",
                isActive: true,
            });

        }

        // ====================================
        // REJECTED BUSINESSES
        // ====================================

        if (status === "rejected") {

            conditions.push({
                approvalStatus: "rejected",
            });

        }

        // ====================================
        // INACTIVE BUSINESSES
        // ====================================

        if (status === "inactive") {

            conditions.push({
                $or: [
                    {
                        isActive: {
                            $ne: true,
                        },
                    },
                    {
                        approvalStatus: {
                            $ne: "approved",
                        },
                    },
                ],
            });

        }

        // ====================================
        // FINAL FILTER
        // ====================================

        const filter = conditions.length
            ? { $and: conditions }
            : {};

        // ====================================
        // FETCH BUSINESSES AND TOTAL COUNT
        // ====================================

        const [businesses, total] =
            await Promise.all([

                Business.find(filter)
                    .select(
                        "businessName businessType city shortDescription initials website instagramHandle logo views isActive approvalStatus approvedAt rejectionReason createdAt updatedAt"
                    )
                    .sort({
                        createdAt: -1,
                        _id: -1,
                    })
                    .skip(skip)
                    .limit(pageLimit)
                    .lean(),

                Business.countDocuments(filter),

            ]);

        // Normalize all business records.

        const formattedBusinesses =
            businesses.map(formatBusiness);

        // ====================================
        // SUCCESS RESPONSE
        // ====================================

        return res.status(200).json({

            success: true,

            businesses: formattedBusinesses,

            pagination: {
                currentPage: pageNumber,

                limit: pageLimit,

                totalBusinesses: total,

                totalPages: Math.ceil(
                    total / pageLimit
                ),
            },

        });

    } catch (error) {

        console.error(
            "Get Businesses Error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to fetch businesses",
        });

    }
};

// ========================================
// 2. GET SINGLE BUSINESS DETAILS
// ========================================

const getBusinessById = async (req, res) => {
    try {

        const { id } = req.params;

        // VALIDATE BUSINESS ID

        if (!isValidBusinessId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid business ID",
            });

        }

        // FETCH BUSINESS WITH PRIVATE DETAILS

        const business = await Business.findById(id)
            .select("+owner +verificationContact -__v")
            .lean();

        if (!business) {

            return res.status(404).json({
                success: false,
                message: "Business not found",
            });

        }

        // SUCCESS RESPONSE

        return res.status(200).json({

            success: true,

            business: formatBusiness(business),

        });

    } catch (error) {

        console.error(
            "Get Business Details Error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to fetch business details",
        });

    }
};

// ========================================
// 3. APPROVE BUSINESS
// ========================================

const approveBusiness = async (req, res) => {
    try {

        const { id } = req.params;

        // VALIDATE BUSINESS ID

        if (!isValidBusinessId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid business ID",
            });

        }

        // ====================================
        // APPROVE AND ACTIVATE BUSINESS
        // ====================================

        const business =
            await Business.findByIdAndUpdate(

                id,

                {
                    $set: {

                        approvalStatus: "approved",

                        approvedBy: req.admin._id,

                        approvedAt: new Date(),

                        rejectionReason: "",

                        isActive: true,

                    },
                },

                {
                    returnDocument: "after",

                    runValidators: true,
                }

            )
                .select(
                    "businessName approvalStatus approvedBy approvedAt isActive rejectionReason"
                )
                .lean();

        // CHECK BUSINESS EXISTS

        if (!business) {

            return res.status(404).json({
                success: false,
                message: "Business not found",
            });

        }

        // SUCCESS RESPONSE

        return res.status(200).json({

            success: true,

            message: "Business approved successfully",

            business: formatBusiness(business),

        });

    } catch (error) {

        console.error(
            "Approve Business Error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to approve business",
        });

    }
};

// ========================================
// 4. REJECT BUSINESS
// ========================================

const rejectBusiness = async (req, res) => {
    try {

        const { id } = req.params;

        const { reason } = req.body || {};

        // VALIDATE BUSINESS ID

        if (!isValidBusinessId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid business ID",
            });

        }

        // VALIDATE REJECTION REASON

        if (
            typeof reason !== "string" ||
            !reason.trim() ||
            reason.trim().length > 500
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "A rejection reason of up to 500 characters is required",

            });

        }

        // ====================================
        // REJECT AND DEACTIVATE BUSINESS
        // ====================================

        const business =
            await Business.findByIdAndUpdate(

                id,

                {
                    $set: {

                        approvalStatus: "rejected",

                        rejectionReason: reason.trim(),

                        approvedBy: null,

                        approvedAt: null,

                        isActive: false,

                    },
                },

                {
                    returnDocument: "after",

                    runValidators: true,
                }

            )
                .select(
                    "businessName approvalStatus rejectionReason isActive approvedAt"
                )
                .lean();

        // CHECK BUSINESS EXISTS

        if (!business) {

            return res.status(404).json({
                success: false,
                message: "Business not found",
            });

        }

        // SUCCESS RESPONSE

        return res.status(200).json({

            success: true,

            message: "Business rejected successfully",

            business: formatBusiness(business),

        });

    } catch (error) {

        console.error(
            "Reject Business Error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to reject business",
        });

    }
};

// ========================================
// 5. UPDATE BUSINESS INFORMATION
// ========================================

const updateBusiness = async (req, res) => {
    try {

        const { id } = req.params;

        // VALIDATE BUSINESS ID

        if (!isValidBusinessId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid business ID",
            });

        }

        // ====================================
        // ALLOWED EDITABLE FIELDS
        // ====================================

        const allowedFields = [

            "businessName",

            "businessType",

            "city",

            "shortDescription",

            "website",

            "instagramHandle",

            "logo",

        ];

        const body = req.body;

        if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body)
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid request body",
            });

        }

        const updates = {};

        // ====================================
        // VALIDATE EDITABLE FIELDS
        // ====================================

        for (const field of Object.keys(body)) {

            if (!allowedFields.includes(field)) {

                return res.status(400).json({

                    success: false,

                    message:
                        `Field ${field} cannot be edited`,

                });

            }

            if (typeof body[field] !== "string") {

                return res.status(400).json({

                    success: false,

                    message:
                        `Invalid value for ${field}`,

                });

            }

            updates[field] = body[field].trim();

        }

        if (Object.keys(updates).length === 0) {

            return res.status(400).json({

                success: false,

                message:
                    "No business information provided",

            });

        }

        // ====================================
        // GENERATE BUSINESS INITIALS
        // ====================================

        if (updates.businessName) {

            const words = updates.businessName
                .split(/\s+/)
                .filter(Boolean);

            if (words.length > 0) {

                updates.initials =
                    words.length >= 2

                        ? (
                            words[0].charAt(0) +
                            words[1].charAt(0)
                        ).toUpperCase()

                        : words[0]
                            .substring(0, 2)
                            .toUpperCase();

            }

        }

        // ====================================
        // NORMALIZE INSTAGRAM HANDLE
        // ====================================

        if (updates.instagramHandle) {

            updates.instagramHandle =
                "@" +
                updates.instagramHandle.replace(
                    /^@/,
                    ""
                );

        }

        // ====================================
        // UPDATE BUSINESS
        // ====================================

        const business =
            await Business.findByIdAndUpdate(

                id,

                {
                    $set: updates,
                },

                {
                    returnDocument: "after",

                    runValidators: true,
                }

            )
                .select("-__v")
                .lean();

        if (!business) {

            return res.status(404).json({
                success: false,
                message: "Business not found",
            });

        }

        // SUCCESS RESPONSE

        return res.status(200).json({

            success: true,

            message: "Business updated successfully",

            business: formatBusiness(business),

        });

    } catch (error) {

        if (error.name === "ValidationError") {

            return res.status(400).json({

                success: false,

                message: error.message,

            });

        }

        console.error(
            "Update Business Error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to update business",
        });

    }
};

// ========================================
// 6. ACTIVATE / DEACTIVATE BUSINESS
// ========================================

const updateBusinessStatus = async (req, res) => {
    try {

        const { id } = req.params;

        const { isActive } = req.body || {};

        // VALIDATE BUSINESS ID

        if (!isValidBusinessId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid business ID",
            });

        }

        // VALIDATE STATUS

        if (typeof isActive !== "boolean") {

            return res.status(400).json({

                success: false,

                message:
                    "isActive must be true or false",

            });

        }

        const filter = {
            _id: id,
        };

        // ====================================
        // ONLY APPROVED BUSINESSES
        // CAN BE ACTIVATED
        // ====================================

        if (isActive === true) {

            filter.approvalStatus = "approved";

        }

        // ====================================
        // UPDATE BUSINESS STATUS
        // ====================================

        const business =
            await Business.findOneAndUpdate(

                filter,

                {
                    $set: {
                        isActive,
                    },
                },

                {
                    returnDocument: "after",

                    runValidators: true,
                }

            )
                .select(
                    "businessName approvalStatus isActive approvedAt rejectionReason"
                )
                .lean();

        // ====================================
        // HANDLE NOT FOUND OR NOT APPROVED
        // ====================================

        if (!business) {

            const exists = await Business.exists({
                _id: id,
            });

            if (!exists) {

                return res.status(404).json({

                    success: false,

                    message: "Business not found",

                });

            }

            return res.status(409).json({

                success: false,

                message:
                    "Only approved businesses can be activated",

            });

        }

        // SUCCESS RESPONSE

        return res.status(200).json({

            success: true,

            message: isActive

                ? "Business activated successfully"

                : "Business deactivated successfully",

            business: formatBusiness(business),

        });

    } catch (error) {

        console.error(
            "Business Status Error:",
            error.message
        );

        return res.status(500).json({

            success: false,

            message: "Unable to update business status",

        });

    }
};

// ========================================
// 7. DELETE BUSINESS
// ========================================

const deleteBusiness = async (req, res) => {
    try {

        const { id } = req.params;

        // VALIDATE BUSINESS ID

        if (!isValidBusinessId(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid business ID",
            });

        }

        // DELETE BUSINESS RECORD

        const business =
            await Business.findByIdAndDelete(id)
                .select("businessName")
                .lean();

        if (!business) {

            return res.status(404).json({

                success: false,

                message: "Business not found",

            });

        }

        return res.status(200).json({

            success: true,

            message: "Business deleted successfully",

            deletedBusiness: {

                id: business._id,

                businessName: business.businessName,

            },

        });

    } catch (error) {

        console.error(
            "Delete Business Error:",
            error.message
        );

        return res.status(500).json({

            success: false,

            message: "Unable to delete business",

        });

    }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {

    getAllBusinesses,

    getBusinessById,

    approveBusiness,

    rejectBusiness,

    updateBusiness,

    updateBusinessStatus,

    deleteBusiness,

};