
const Enquiry = require("../models/Enquiry");

// ========================================
// SUBMIT CONTACT ENQUIRY
// POST /api/enquiries
// ========================================

const submitEnquiry = async (req, res) => {
    try {
        const {
            name,
            email,
            subject,
            message,
        } = req.body || {};

        // Validate required fields

        const fields = [name, email, subject, message];

        if (
            fields.some(
                (field) =>
                    typeof field !== "string" ||
                    !field.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required.",
            });
        }

        // Save enquiry to MongoDB

        await Enquiry.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            subject: subject.trim(),
            message: message.trim(),
        });

        return res.status(201).json({
            success: true,
            message:
                "Your message has been sent successfully. Our team will get back to you soon.",
        });

    } catch (error) {

        // Handle schema validation errors

        if (error.name === "ValidationError") {
            const validationMessage = Object.values(
                error.errors
            )[0]?.message;

            return res.status(400).json({
                success: false,
                message:
                    validationMessage || "Invalid enquiry details.",
            });
        }

        console.error(
            "Enquiry submission error:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message:
                "Unable to send your message. Please try again later.",
        });
    }
};

module.exports = {
    submitEnquiry,
};
