import { useEffect } from "react";

import {
  ArrowUpRight,
  BadgeCheck,
} from "lucide-react";

import { Link } from "react-router-dom";

import Footer from "../Components/Footer.jsx";

import BusinessOwnerOnly from
  "../Components/BusinessOwnerOnly.jsx";

import "../Styles/AboutUs.css";

// ========================================
// ABOUT GALLERY IMAGES
// ========================================

const galleryImages = [
  {
    src: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=85",
    alt: "Founders collaborating around a table",
  },
  {
    src: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85",
    alt: "Business team discussing a project",
  },
  {
    src: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=85",
    alt: "Team working together in a modern office",
  },
  {
    src: "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=900&q=85",
    alt: "Colleagues sharing ideas in a meeting",
  },
];

// ========================================
// MISSION POINTS
// ========================================

const missionPoints = [
  {
    number: "01",
    title: "Discover businesses",
  },
  {
    number: "02",
    title: "Build valuable connections",
  },
  {
    number: "03",
    title: "Grow together across India",
  },
];

// ========================================
// ABOUT US PAGE
// ========================================

function AboutUs() {

  // SCROLL TO TOP

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  return (
    <>

      <main className="about-page" id="top">

        {/* ABOUT HERO BANNER */}

        <section
          className="about-hero"
          aria-labelledby="about-hero-title"
        >

          <div
            className="about-hero-overlay"
            aria-hidden="true"
          />

          <div className="about-shell about-hero-content">

            {/* HERO CONTENT */}

            <div className="about-hero-copy">

              <div className="about-kicker about-kicker-light">

                <span className="about-kicker-dot" />

                THE BIZZCONNECT ECOSYSTEM

              </div>

              <h1 id="about-hero-title">
                About Us
              </h1>

              <p className="about-hero-description">

                Connecting Bharat&apos;s startups,
                businesses &amp; innovators.

              </p>

              {/* BUSINESS OWNERS ONLY */}

              <BusinessOwnerOnly>

                <Link
                  className="about-button"
                  to="/list-your-business"
                >

                  List Your Business

                  <ArrowUpRight
                    size={17}
                    aria-hidden="true"
                  />

                </Link>

              </BusinessOwnerOnly>

            </div>

            {/* ABOUT BADGE */}

            <span
              className="about-hero-badge"
              aria-hidden="true"
            >
              ABOUT US
            </span>

            {/* HERO MISSION NOTE */}

            <div className="about-hero-note">

              <BadgeCheck
                size={20}
                aria-hidden="true"
              />

              <span>
                Built for India&apos;s next
                generation of businesses.
              </span>

            </div>

          </div>

        </section>

        {/* ABOUT INFORMATION */}

        <section
          className="about-shell about-mission"
          aria-labelledby="mission-title"
        >

          {/* FOUR ALIGNED IMAGE CARDS */}

          <div
            className="about-collage"
            aria-label="BizzConnect community"
          >

            {galleryImages.map((image) => (

              <div
                className="about-collage-item"
                key={image.src}
              >

                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  decoding="async"
                />

              </div>

            ))}

            <span className="about-collage-badge">
              DISCOVER / CONNECT / GROW
            </span>

          </div>

          {/* ABOUT US INFORMATION */}

          <div className="about-mission-copy">

            <p className="about-kicker">
              WHO WE ARE
            </p>

            <h2 id="mission-title">

              Empowering India&apos;s Growing
              Business Ecosystem.

            </h2>

            <p className="about-mission-description">

              BizzConnect brings emerging startups,
              MSMEs and growing businesses across
              India together on one platform.

            </p>

            <p className="about-mission-description">

              We help businesses gain visibility,
              discover opportunities and build
              meaningful connections that encourage
              collaboration and growth.

            </p>

            {/* MISSION POINTS */}

            <div className="about-mission-points">

              {missionPoints.map((point) => (

                <div
                  className="about-mission-point"
                  key={point.number}
                >

                  <strong>{point.number}</strong>

                  <span>{point.title}</span>

                </div>

              ))}

            </div>

          </div>

        </section>

      </main>

      {/* GLOBAL FOOTER */}

      <Footer />

    </>
  );
}

export default AboutUs;