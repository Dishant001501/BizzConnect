
import {
    ArrowUpRight,
    ShieldCheck,
    Lock,
    BadgeCheck
} from "lucide-react";

import "../Styles/Footer.css";

function Footer() {
    return (
        <footer className="site-footer">

            <div className="footer-container">

                {/* BRAND CONTENT */}
                <div className="footer-brand">
                    <a href="/" className="footer-logo">
                        Bizz<span>Connect</span>
                        <span className="footer-logo-dot">.</span>
                    </a>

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

                {/* DIRECTORY INDEX */}
                <div className="footer-column">
                    <h4>DIRECTORY INDEX</h4>
                    <a href="#manufacturers">Verified Manufacturers</a>
                    <a href="#exporters">B2B Exporters</a>
                    <a href="#suppliers">Industrial Suppliers</a>
                    <a href="#startups">Emerging Unicorns</a>
                    <a href="#compliance">MCA & GST Compliance</a>
                </div>

                {/* ECOSYSTEM HUBS */}
                <div className="footer-column">
                    <h4>ECOSYSTEM HUBS</h4>
                    <a href="#bengaluru">Bengaluru Tech Cluster</a>
                    <a href="#ncr">NCR Corporate Corridor</a>
                    <a href="#mumbai">Mumbai Financial District</a>
                    <a href="#infrastructure">Tech Infrastructure</a>
                </div>

                {/* GOVERNANCE */}
                <div className="footer-column">
                    <h4>GOVERNANCE & SUPPORT</h4>
                    <a href="#press">Press & Media Kit</a>
                    <a href="#privacy">Privacy Framework</a>
                    <a href="#terms">Terms of Enterprise</a>
                    <a href="#contact">Contact Support</a>
                </div>

            </div>

            {/* FOOTER BOTTOM */}
            <div className="footer-bottom">

                <p>
                    © 2025 BizzConnect India Technologies Private Limited.
                    All rights reserved.
                </p>

                <div className="footer-security">
                    <span>
                        <ShieldCheck size={15} />
                        ISO 27001 Certified Platform
                    </span>

                    <span>
                        <Lock size={14} />
                        Secured with 256-Bit TLS
                    </span>
                </div>

                <a href="#top" className="footer-back-top">
                    BACK TO TOP
                    <ArrowUpRight size={15} />
                </a>

            </div>

        </footer>
    );
}

export default Footer;
