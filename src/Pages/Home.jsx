
import {
    ArrowUpRight,
    ArrowRight,
    Rocket,
    Lightbulb,
    TrendingUp,
    Building2,
    Sparkles
} from "lucide-react";

import CompanyMarquee from "../Components/CompanyMarquee.jsx";
import ServiceCards from "../Components/ServiceCards.jsx";
import StartupShowcase from "../Components/StartupShowcase.jsx";
import CityExplore from "../Components/CityExplore.jsx";
import StartupCTA from "../Components/StartupCTA.jsx";
import Footer from "../Components/Footer.jsx";

import "../Styles/Home.css";

function Home() {
    return (
        <main className="home-page">

            {/* HERO SECTION */}
            <section className="hero-section">

                <div className="hero-content">

                    <div className="hero-eyebrow">
                        <span className="eyebrow-dot"></span>
                        INDIA'S STARTUP ECOSYSTEM
                    </div>

                    <h1 className="hero-title">
                        Where India's
                        <br />
                        next big ideas
                        <br />
                        <span>take off.</span>
                    </h1>

                    <p className="hero-description">
                        Discover promising startups, connect with innovative
                        businesses and explore India's growing entrepreneurial
                        ecosystem.
                    </p>

                    <div className="hero-actions">
                        <a href="#explore" className="hero-primary-btn">
                            Explore Startups
                            <ArrowUpRight size={19} />
                        </a>

                        <a href="#stories" className="hero-secondary-btn">
                            Discover More
                            <ArrowRight size={17} />
                        </a>
                    </div>

                    <div className="hero-bottom-text">
                        <span className="hero-line"></span>
                        <p>DISCOVER. CONNECT. GROW.</p>
                    </div>

                </div>

                {/* HERO VISUAL */}
                <div className="hero-visual">

                    <div className="visual-orbit orbit-one"></div>
                    <div className="visual-orbit orbit-two"></div>

                    <div className="visual-card main-visual-card">

                        <div className="visual-card-top">
                            <span>THE FUTURE IS HERE</span>
                            <Sparkles size={19} />
                        </div>

                        <div className="rocket-circle">
                            <Rocket size={58} strokeWidth={1.4} />
                        </div>

                        <h2>
                            Build
                            <br />
                            something
                            <br />
                            <span>remarkable.</span>
                        </h2>

                        <div className="visual-card-footer">
                            <span>IDEAS INTO IMPACT</span>
                            <ArrowUpRight size={21} />
                        </div>

                    </div>

                    <div className="floating-card floating-card-top">
                        <div className="floating-icon">
                            <Lightbulb size={21} />
                        </div>
                        <div>
                            <strong>Fresh Ideas</strong>
                            <span>New possibilities</span>
                        </div>
                    </div>

                    <div className="floating-card floating-card-bottom">
                        <div className="floating-icon">
                            <TrendingUp size={21} />
                        </div>
                        <div>
                            <strong>Growing Together</strong>
                            <span>Startup ecosystem</span>
                        </div>
                    </div>

                    <div className="visual-decoration decoration-one"></div>
                    <div className="visual-decoration decoration-two"></div>

                </div>

            </section>

            {/* COMPANY MARQUEE */}
            <CompanyMarquee />

            {/* FOUR SERVICE CARDS */}
            <ServiceCards />

            {/* STARTUP SHOWCASE */}
            <StartupShowcase />

            {/* EXPLORE STARTUPS BY CITY */}
            <CityExplore />

            {/* STARTUP CTA BANNER */}
            <StartupCTA />

            {/* BOTTOM INTRO STRIP */}
            <section className="hero-info-strip">

                <div>
                    <Building2 size={21} />
                    <span>Discover Businesses</span>
                </div>

                <div>
                    <Lightbulb size={21} />
                    <span>Explore Innovations</span>
                </div>

                <div>
                    <TrendingUp size={21} />
                    <span>Find Opportunities</span>
                </div>

            </section>

            {/* FOOTER */}
            <Footer />

        </main>
    );
}

export default Home;
