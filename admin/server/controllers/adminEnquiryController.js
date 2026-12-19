
const Enquiry = require("../models/Enquiry");

// GET /api/admin/enquiries

const getAllEnquiries = async (req, res) => {
    try {
        const {
            search = "",
            page = "1",
            limit = "10",
        } = req.query;

        if (typeof search !== "string" || search.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Invalid search query.",
            });
        }

        const currentPage = Math.min(
            10000,
            Math.max(1, parseInt(page, 10) || 1)
        );

        const pageSize = Math.min(
            50,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const filter = {};

        if (search.trim()) {
            const escapedSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const regex = new RegExp(escapedSearch, "i");

            filter.$or = [
                { name: regex },
                { email: regex },
                { subject: regex },
                { message: regex },
            ];
        }

        const [enquiries, filteredCount, totalEnquiries] =
            await Promise.all([
                Enquiry.find(filter)
                    .select("_id name email subject message createdAt")
                    .sort({ createdAt: -1, _id: -1 })
                    .skip((currentPage - 1) * pageSize)
                    .limit(pageSize)
                    .lean(),

                Enquiry.countDocuments(filter),

                Enquiry.countDocuments({}),
            ]);

        return res.status(200).json({
            success: true,
            enquiries,

            stats: {
                totalEnquiries,
            },

            pagination: {
                currentPage,
                limit: pageSize,
                totalEnquiries: filteredCount,
                totalPages: Math.ceil(filteredCount / pageSize),
            },
        });

    } catch (error) {
        console.error(
            "Admin enquiry fetch error:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Unable to fetch enquiries.",
        });
    }
};

module.exports = {
    getAllEnquiries,
};
