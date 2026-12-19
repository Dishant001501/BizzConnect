
const API_URL = (
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/auth"
)
    .replace(/\/+$/, "")
    .replace(/\/auth$/, "");

// ==========================================
// SUBMIT CONTACT ENQUIRY
// ==========================================

export const submitEnquiry = async ({
    name,
    email,
    subject,
    message,
}) => {
    try {
        const response = await fetch(
            `${API_URL}/enquiries`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                },

                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    subject: subject.trim(),
                    message: message.trim(),
                }),
            }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok || !data || data.success !== true) {
            const error = new Error(
                data?.message ||
                "Unable to send your message. Please try again."
            );

            error.status = response.status;

            throw error;
        }

        return data;

    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                "Unable to connect to the backend server."
            );
        }

        throw error;
    }
};
