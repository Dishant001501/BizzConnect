import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
} from "lucide-react";
import { Link } from "react-router-dom";

import Footer from "../Components/Footer.jsx";
import "../Styles/AboutUs.css";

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

const workAreas = [
  {
    number: "01",
    title: "Startup Discovery",
    description:
      "Find active startups, innovative businesses, and high-growth companies shaping India's next chapter.",
    action: "Explore",
    theme: "dark",
    to: "/explore",
  },
  {
    number: "02",
    title: "Problem Solving",
    description:
      "Make meaningful connections between real business challenges and people building practical solutions.",
    action: "View problems",
    theme: "slate",
    to: "/problems",
  },
  {
    number: "03",
    title: "PR & Media Hub",
    description:
      "Share milestones, launches, and founder stories with the ecosystem that is ready to take notice.",
    action: "Read PR hub",
    theme: "orange",
    to: "/pr-hub",
  },
];

function AboutUs() {
  return (
    <main className="about-page" id="top">
      <section className="about-hero" aria-labelledby="about-hero-title">
        <div className="about-hero-overlay" />

        <div className="about-shell about-hero-content">
          <div className="about-hero-copy">
           
              
            

            <h1 id="about-hero-title">About Us</h1>

            <p className="about-hero-description">
              Connecting Bharat&apos;s startups, businesses &amp; innovators.
            </p>

            <Link className="about-button about-button-orange" to="/list-your-business">
              List Your Business
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <span className="about-hero-badge">ABOUT US</span>

          <div className="about-hero-note" aria-label="BizzConnect mission">
            <BadgeCheck size={18} aria-hidden="true" />
            <span>Built for India&apos;s next generation of businesses</span>
          </div>
        </div>
      </section>

      <section className="about-shell about-mission" aria-labelledby="mission-title">
        <div className="about-collage" aria-label="BizzConnect community">
          {galleryImages.map((image, index) => (
            <div className={`about-collage-item about-collage-item-${index + 1}`} key={image.src}>
              <img src={image.src} alt={image.alt} loading="lazy" />
            </div>
          ))}

          <span className="about-collage-badge">DISCOVER / CONNECT / GROW</span>
        </div>

        <div className="about-mission-copy">
          
          <h2 id="mission-title">Empowering India&apos;s Growing Business Ecosystem</h2>

          <p>
            BizzConnect is the bridge between emerging startups, regional MSMEs,
            and high-growth businesses across Bharat. We make it easier to find
            the right company, partner, and opportunity.
          </p>

          <p>
            From discovery to collaboration, we help businesses become visible,
            credible, and connected to the people who can move them forward.
          </p>

          <div className="about-mission-points">
            <div>
              <strong>01</strong>
              <span>Discover verified businesses</span>
            </div>
            <div>
              <strong>02</strong>
              <span>Build valuable connections</span>
            </div>
            <div>
              <strong>03</strong>
              <span>Grow together, across India</span>
            </div>
          </div>
        </div>
      </section>

      <section className="about-work" aria-labelledby="work-title">
        <div className="about-shell">
          <div className="about-section-heading">
            <div>
          
              <h2 id="work-title">Make every connection count.</h2>
            </div>
            <p>
              A focused ecosystem layer for founders, businesses, and people
              looking for what&apos;s next.
            </p>
          </div>

          <div className="about-work-grid">
            {workAreas.map((area) => {
              return (
                <article className={`about-work-card about-work-card-${area.theme}`} key={area.number}>
                  <div className="about-work-card-content">
                 
                    <h3>{area.title}</h3>
                    <p>{area.description}</p>
                  </div>

                  <Link className="about-work-link" to={area.to}>
                    {area.action}
                    <ArrowUpRight size={19} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>

          <Link className="about-outline-button" to="/explore">
            Explore all startups
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="about-cta" aria-labelledby="about-cta-title">
        <div className="about-cta-pattern" />
        <div className="about-shell about-cta-content">
          <Building2 size={30} strokeWidth={1.5} aria-hidden="true" />
          <h2 id="about-cta-title">Startups, MSMEs, innovators — discover &amp; grow together.</h2>
          <p>Join the network helping India&apos;s business ecosystem move forward.</p>
          <Link className="about-button about-button-orange" to="/list-your-business">
            List Your Business
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default AboutUs;
