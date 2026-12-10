import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    Info,
    Mail,
    BadgeCheck
} from "lucide-react";

import "../Styles/Footer.css";

function Footer() {

    // ========================================
    // SCROLL TO TOP
    // ========================================

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant"
        });
    };

    const handleBackToTop = (event) => {
        event.preventDefault();

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "instant" : "smooth"
        });
    };

    return (
        <footer className="site-footer">

            <div className="footer-container">

                {/* ========================================
                    BRAND CONTENT
                ======================================== */}

                <div className="footer-brand">

                    <Link
                        to="/"
                        className="footer-logo"
                        onClick={scrollToTop}
                    >
                        Bizz<span>Connect</span>
                        <span className="footer-logo-dot">.</span>
                    </Link>

                    <span className="footer-label">
                        INSTITUTIONAL BUSINESS NETWORK
                    </span>

                    <p>
                        The institutional registry & intelligence layer
                        for high-growth enterprises, founders, and
                        verified suppliers across 36 states and territories.
                    </p>

                    <div className="footer-verified">
                        <BadgeCheck size={17} />
                        MCA Verified Registry
                    </div>

                </div>

                {/* ========================================
                    DIRECTORY INDEX
                ======================================== */}

                <div className="footer-column">

                    <h4>DIRECTORY INDEX</h4>

                    <a href="#manufacturers">
                        Verified Manufacturers
                    </a>

                    <a href="#exporters">
                        B2B Exporters
                    </a>

                    <a href="#suppliers">
                        Industrial Suppliers
                    </a>

                    <a href="#startups">
                        Emerging Unicorns
                    </a>

                    <a href="#compliance">
                        MCA & GST Compliance
                    </a>

                </div>

                {/* ========================================
                    ECOSYSTEM HUBS
                ======================================== */}

                <div className="footer-column">

                    <h4>ECOSYSTEM HUBS</h4>

                    <a href="#bengaluru">
                        Bengaluru Tech Cluster
                    </a>

                    <a href="#ncr">
                        NCR Corporate Corridor
                    </a>

                    <a href="#mumbai">
                        Mumbai Financial District
                    </a>

                    <a href="#infrastructure">
                        Tech Infrastructure
                    </a>

                </div>

                {/* ========================================
                    GOVERNANCE & SUPPORT
                ======================================== */}

                <div className="footer-column">

                    <h4>GOVERNANCE & SUPPORT</h4>

                    <a href="#press">
                        Press & Media Kit
                    </a>

                    <a href="#privacy">
                        Privacy Framework
                    </a>

                    <a href="#terms">
                        Terms of Enterprise
                    </a>

                    <Link
                        to="/contact"
                        onClick={scrollToTop}
                    >
                        Contact Support
                    </Link>

                </div>

            </div>

            {/* ========================================
                FOOTER BOTTOM
            ======================================== */}

            <div className="footer-bottom">

                {/* COPYRIGHT */}

                <p>
                    © 2025 BizzConnect India Technologies Private Limited.
                    All rights reserved.
                </p>

                {/* ABOUT US & CONTACT US */}

                <div className="footer-page-links">

                    <Link
                        to="/about"
                        className="footer-page-link"
                        onClick={scrollToTop}
                    >
                        <Info size={15} />

                        <span>About Us</span>
                    </Link>

                    <Link
                        to="/contact"
                        className="footer-page-link"
                        onClick={scrollToTop}
                    >
                        <Mail size={15} />

                        <span>Contact Us</span>
                    </Link>

                </div>

                {/* BACK TO TOP */}

                <a
                    href="#top"
                    className="footer-back-top"
                    onClick={handleBackToTop}
                >
                    BACK TO TOP

                    <ArrowUpRight size={15} />
                </a>

            </div>

        </footer>
    );
}

export default Footer;