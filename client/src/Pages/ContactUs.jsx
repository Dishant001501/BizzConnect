
import { useEffect, useRef, useState } from "react";

import { submitEnquiry } from "../Services/enquiryService";

import "../Styles/ContactUs.css";
import Footer from "../Components/Footer.jsx";

const ContactUs = () => {

    // ========================================
    // FORM STATES
    // ========================================

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const submittingRef = useRef(false);

    // ========================================
    // SCROLL TO TOP ON PAGE ENTRY
    // ========================================

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant",
        });
    }, []);

    // ========================================
    // HANDLE CONTACT FORM SUBMISSION
    // ========================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (submittingRef.current) return;

        const form = event.currentTarget;
        const formData = new FormData(form);

        const enquiryData = {
            name: String(formData.get("name") || "").trim(),

            email: String(formData.get("email") || "")
                .trim()
                .toLowerCase(),

            subject: String(formData.get("subject") || "").trim(),

            message: String(formData.get("message") || "").trim(),
        };

        setSuccess("");
        setError("");

        // Validate form fields

        if (
            !enquiryData.name ||
            !enquiryData.email ||
            !enquiryData.subject ||
            !enquiryData.message
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        if (enquiryData.name.length < 2) {
            setError("Name must contain at least 2 characters.");
            return;
        }

        if (enquiryData.message.length < 10) {
            setError("Message must contain at least 10 characters.");
            return;
        }

        submittingRef.current = true;
        setIsSubmitting(true);

        try {
            const response = await submitEnquiry(enquiryData);

            setSuccess(
                response.message ||
                "Your message has been sent successfully."
            );

            form.reset();

        } catch (err) {
            setError(
                err.message ||
                "Unable to send your message. Please try again."
            );

        } finally {
            submittingRef.current = false;
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <main className="contact-page">

                {/* MAIN CONTACT LAYOUT */}

                <section className="contact-content">

                    {/* LEFT SIDE CONTENT */}

                    <div className="contact-details">

                        {/* CONTACT INTRO */}

                        <div className="contact-intro">

                            <div className="contact-eyebrow">
                                <span className="contact-eyebrow-dot" />
                                GET IN TOUCH
                            </div>

                            <h1>
                                Good ideas start
                                <br />
                                with a
                                <br />
                                <span>conversation.</span>
                            </h1>

                            <p className="contact-lede">
                                Have a story, partnership, or question?
                                We’d love to hear from you.
                            </p>

                        </div>

                        {/* CONTACT INFORMATION */}

                        <div className="contact-information">

                            <h2>We’re all ears.</h2>

                            <p className="contact-information-description">
                                Whether you’re building something new
                                or want to share a story with us,
                                our team is ready to listen.
                            </p>

                            {/* GENERAL ENQUIRIES */}

                            <div className="contact-detail">

                                <span
                                    className="contact-detail-icon"
                                    aria-hidden="true"
                                >
                                    ↗
                                </span>

                                <div>
                                    <span className="contact-label">
                                        GENERAL ENQUIRIES
                                    </span>

                                    <a href="mailto:hello@bizzconnect.in">
                                        hello@bizzconnect.in
                                    </a>
                                </div>

                            </div>

                            {/* STARTUP STORIES */}

                            <div className="contact-detail">

                                <span
                                    className="contact-detail-icon"
                                    aria-hidden="true"
                                >
                                    ✳
                                </span>

                                <div>
                                    <span className="contact-label">
                                        STARTUP STORIES
                                    </span>

                                    <a href="mailto:stories@bizzconnect.in">
                                        stories@bizzconnect.in
                                    </a>
                                </div>

                            </div>

                            {/* RESPONSE NOTE */}

                            <div className="contact-note">

                                <span className="contact-note-dot" />

                                We usually get back within two
                                business days.

                            </div>

                        </div>

                    </div>

                    {/* RIGHT SIDE CONTACT FORM */}

                    <form
                        className="contact-form"
                        onSubmit={handleSubmit}
                        aria-busy={isSubmitting}
                    >

                        {/* FORM HEADER */}

                        <div className="contact-form-heading">

                            <p className="contact-label">
                                SEND A NOTE
                            </p>

                            <h2>What’s on your mind?</h2>

                            <p className="contact-form-description">
                                Fill in your details and tell us
                                how we can help.
                            </p>

                        </div>

                        {/* CONTACT FORM FIELDS */}

                        <div className="contact-fields">

                            {/* NAME */}

                            <label htmlFor="contact-name">

                                YOUR NAME

                                <input
                                    id="contact-name"
                                    type="text"
                                    name="name"
                                    autoComplete="name"
                                    placeholder="e.g. Xyz Patel"
                                    minLength={2}
                                    maxLength={100}
                                    disabled={isSubmitting}
                                    required
                                />

                            </label>

                            {/* EMAIL ADDRESS */}

                            <label htmlFor="contact-email">

                                EMAIL ADDRESS

                                <input
                                    id="contact-email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    maxLength={254}
                                    disabled={isSubmitting}
                                    required
                                />

                            </label>

                            {/* SUBJECT */}

                            <label
                                htmlFor="contact-subject"
                                className="contact-field-full"
                            >

                                I’M GETTING IN TOUCH ABOUT

                                <select
                                    id="contact-subject"
                                    name="subject"
                                    defaultValue=""
                                    disabled={isSubmitting}
                                    required
                                >

                                    <option value="" disabled>
                                        Choose a topic
                                    </option>

                                    <option value="Sharing a startup story">
                                        Sharing a startup story
                                    </option>

                                    <option value="Press and media">
                                        Press and media
                                    </option>

                                    <option value="Something else">
                                        Something else
                                    </option>

                                </select>

                            </label>

                            {/* MESSAGE */}

                            <label
                                htmlFor="contact-message"
                                className="contact-field-full"
                            >

                                YOUR MESSAGE

                                <textarea
                                    id="contact-message"
                                    name="message"
                                    rows={5}
                                    placeholder="Tell us a little about it..."
                                    minLength={10}
                                    maxLength={3000}
                                    disabled={isSubmitting}
                                    required
                                />

                            </label>

                        </div>

                        {/* SUCCESS MESSAGE */}

                        {success && (
                            <div
                                className="contact-success-message"
                                role="status"
                            >
                                {success}
                            </div>
                        )}

                        {/* ERROR MESSAGE */}

                        {error && (
                            <div
                                className="contact-error-message"
                                role="alert"
                            >
                                {error}
                            </div>
                        )}

                        {/* SUBMIT BUTTON */}

                        <button
                            className="contact-submit"
                            type="submit"
                            disabled={isSubmitting}
                        >

                            {isSubmitting
                                ? "Sending your message..."
                                : "Send your message"
                            }

                            {isSubmitting ? (
                                <span
                                    className="contact-submit-spinner"
                                    aria-hidden="true"
                                />
                            ) : (
                                <span aria-hidden="true">
                                    ↗
                                </span>
                            )}

                        </button>

                        {/* PRIVACY NOTE */}

                        <p className="contact-privacy">

                            By sending this message, you agree
                            to be contacted by our team.

                        </p>

                    </form>

                </section>

                {/* CONTACT BOTTOM STRIP */}

                <div className="contact-footer">

                    <span>
                        INDIA’S STARTUP STORIES, TOLD FIRST
                    </span>

                    <i aria-hidden="true" />

                    <span>
                        THE STARTUP PRESS
                    </span>

                    <i aria-hidden="true" />

                    <span>
                        INDEPENDENT IDEAS. BIGGER IMPACT.
                    </span>

                </div>

            </main>

            {/* GLOBAL FOOTER */}

            <Footer />

        </>
    );
};

export default ContactUs;
