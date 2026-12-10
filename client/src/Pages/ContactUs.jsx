import React, { useEffect } from "react";

import "../Styles/ContactUs.css";
import Footer from "../Components/Footer.jsx";

const ContactUs = () => {

    // SCROLL TO TOP ON PAGE ENTRY

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant",
        });
    }, []);

    return (
        <>
            <main className="contact-page">

                {/* ========================================
                    CONTACT INTRO
                ======================================== */}

                <section className="contact-intro">

                    <div className="page-content-enter">

                        <h1>
                            Good ideas start
                            <br />
                            with a <span>conversation.</span>
                        </h1>

                        <p className="contact-lede">
                            Have a story, partnership, or question?
                            We’d love to hear from you.
                        </p>

                    </div>

                </section>

                {/* ========================================
                    CONTACT CONTENT
                ======================================== */}

                <section className="contact-content">

                    {/* LEFT SIDE CONTACT DETAILS */}

                    <div className="contact-details page-content-enter">

                        <p className="contact-label">
                            GET IN TOUCH
                        </p>

                        <h2>We’re all ears.</h2>

                        <p>
                            Whether you’re building something new
                            or want to share a story with us,
                            our team is ready to listen.
                        </p>

                        {/* GENERAL ENQUIRIES */}

                        <div className="contact-detail">

                            <span className="contact-detail-icon">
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

                            <span className="contact-detail-icon">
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

                    {/* ========================================
                        RIGHT SIDE CONTACT FORM
                    ======================================== */}

                    <form
                        className="contact-form page-content-enter"
                        onSubmit={(event) => event.preventDefault()}
                    >

                        <div className="contact-form-heading">

                            <div>

                                <p className="contact-label">
                                    SEND A NOTE
                                </p>

                                <h2>What’s on your mind?</h2>

                            </div>

                        </div>

                        {/* CONTACT FORM FIELDS */}

                        <div className="contact-fields">

                            <label>
                                YOUR NAME

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="e.g. Xyz Patel"
                                    required
                                />
                            </label>

                            <label>
                                EMAIL ADDRESS

                                <input
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    required
                                />
                            </label>

                            <label>
                                I’M GETTING IN TOUCH ABOUT

                                <select
                                    name="subject"
                                    defaultValue=""
                                    required
                                >

                                    <option value="" disabled>
                                        Choose a topic
                                    </option>

                                    <option>
                                        Sharing a startup story
                                    </option>

                                    <option>
                                        Press and media
                                    </option>

                                    <option>
                                        Something else
                                    </option>

                                </select>

                            </label>

                            <label>
                                YOUR MESSAGE

                                <textarea
                                    name="message"
                                    rows="4"
                                    placeholder="Tell us a little about it..."
                                    required
                                />
                            </label>

                        </div>

                        {/* SUBMIT BUTTON */}

                        <button
                            className="contact-submit"
                            type="submit"
                        >
                            Send your message

                            <span aria-hidden="true">
                                →
                            </span>

                        </button>

                        <p className="contact-privacy">
                            By sending this message, you agree
                            to be contacted by our team.
                        </p>

                    </form>

                </section>

                {/* ========================================
                    CONTACT BOTTOM STRIP
                ======================================== */}

                <div className="contact-footer">

                    <span>
                        INDIA’S STARTUP STORIES, TOLD FIRST
                    </span>

                    <i />

                    <span>
                        THE STARTUP PRESS
                    </span>

                    <i />

                    <span>
                        INDEPENDENT IDEAS. BIGGER IMPACT.
                    </span>

                </div>

            </main>

            {/* GLOBAL FOOTER - OUTSIDE MAIN */}

            <Footer />

        </>
    );
};

export default ContactUs;