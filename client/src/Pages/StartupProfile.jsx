
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Globe,
  Mail,
  Building2
} from "lucide-react";

import { FaInstagram } from "react-icons/fa";

import { startups } from "../data/ExploreData.js";
import { topStartups } from "../data/TopStartupsData.js";
import Footer from "../Components/Footer.jsx";
import "../Styles/StartupProfile.css";

const allStartups = [
  ...startups.map((item) => ({ ...item, source: "explore" })),
  ...topStartups.map((item) => ({ ...item, source: "top-startups" }))
];

function StartupProfile() {
  const { source, id } = useParams();

  // FIND THE EXACT STARTUP
  const startup = allStartups.find(
    (item) =>
      item.source === source &&
      String(item.id) === String(id)
  );

  // RETURN TO THE CORRECT DIRECTORY
  const backLink =
    source === "top-startups" ? "/top-startups" : "/explore";

  // WEBSITE
  const hasWebsite =
    startup?.website && startup.website !== "#";

  // INSTAGRAM
  const instagramUrl = startup?.instagram
    ? startup.instagram.startsWith("http")
      ? startup.instagram
      : `https://www.instagram.com/${startup.instagram.replace("@", "")}`
    : null;

  // SIMILAR STARTUPS
  const similarStartups = startup
    ? allStartups
        .filter(
          (item) =>
            !(
              item.source === startup.source &&
              String(item.id) === String(startup.id)
            )
        )
        .sort((a, b) => {
          const aSameCategory = a.category === startup.category ? 1 : 0;
          const bSameCategory = b.category === startup.category ? 1 : 0;

          return bSameCategory - aSameCategory;
        })
        .slice(0, 3)
    : [];

  if (!startup) {
    return (
      <>
        <main className="profile-not-found">
          <Building2 size={38} />

          <h2>Startup Not Found</h2>

          <p>
            This startup profile may have been removed or is unavailable.
          </p>

          <Link to={backLink} className="profile-back-btn">
            <ArrowLeft size={16} />
            Back to Directory
          </Link>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <main className="startup-profile-page">

        {/* BACK LINK */}
        <Link to={backLink} className="profile-back-link">
          <ArrowLeft size={14} />
          Back to {source === "top-startups" ? "Top Startups" : "Explore"}
        </Link>

        {/* STARTUP HEADER */}
        <section className="profile-header-card">

          <div className="profile-brand">

            <div className="profile-logo">
              {startup.initials}
            </div>

            <div className="profile-title">

              <span className="profile-section-label">
                {startup.category || "STARTUP PROFILE"}
              </span>

              <h1>{startup.name}</h1>

              <p>{startup.description}</p>

              <span className="profile-location">
                <MapPin size={14} />
                {startup.location}
              </span>

            </div>

          </div>

          {hasWebsite ? (
            <a
              href={startup.website}
              target="_blank"
              rel="noreferrer"
              className="profile-website-btn"
            >
              Visit Website
              <ArrowUpRight size={16} />
            </a>
          ) : (
            <span className="profile-website-unavailable">
              Website unavailable
            </span>
          )}

        </section>

        {/* STARTUP OVERVIEW */}
        <section className="profile-information-card">

          <div className="profile-business-info">

            <span className="profile-section-label">
              ABOUT THE BUSINESS
            </span>

            <h2>{startup.name}</h2>

            <p className="profile-description">
              {startup.description}
            </p>

            <div className="profile-detail-row">
              <span>Business Name</span>
              <strong>{startup.name}</strong>
            </div>

            <div className="profile-detail-row">
              <span>Industry / Category</span>
              <strong>{startup.category || "Not provided"}</strong>
            </div>

            <div className="profile-detail-row">
              <span>Headquarters</span>
              <strong>{startup.location || "Not provided"}</strong>
            </div>

            <div className="profile-detail-row">
              <span>Founded</span>
              <strong>{startup.year || "Not provided"}</strong>
            </div>

            <div className="profile-detail-row">
              <span>Growth Index</span>
              <strong>
                {startup.growth != null
                  ? `${startup.growth}%`
                  : "Not provided"}
              </strong>
            </div>

            <div className="profile-detail-row">
              <span>Website</span>

              {hasWebsite ? (
                <a
                  href={startup.website}
                  target="_blank"
                  rel="noreferrer"
                >
                  {startup.website.replace(/^https?:\/\//, "")}
                </a>
              ) : (
                <strong className="profile-muted">
                  Not provided
                </strong>
              )}
            </div>

            <div className="profile-detail-row">
              <span>Instagram</span>

              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaInstagram size={15} />
                  View Instagram
                </a>
              ) : (
                <strong className="profile-muted">
                  Not provided
                </strong>
              )}
            </div>

          </div>

          {/* CONTACT INFORMATION */}
          <div className="profile-contact-section">

            <span className="profile-section-label">
              CONTACT INFORMATION
            </span>

            <div className="profile-contact-card">

              <div className="profile-contact-avatar">
                {startup.contactPerson ? (
                  startup.contactPerson.charAt(0).toUpperCase()
                ) : (
                  <Building2 size={20} />
                )}
              </div>

              <div className="profile-contact-details">

                <strong>
                  {startup.contactPerson || startup.name}
                </strong>

                {startup.contactEmail ? (
                  <a href={`mailto:${startup.contactEmail}`}>
                    <Mail size={13} />
                    {startup.contactEmail}
                  </a>
                ) : (
                  <span className="profile-muted">
                    Contact details not provided
                  </span>
                )}

              </div>

            </div>

          </div>

        </section>

        {/* SOCIAL AND WEBSITE LINKS */}
        <section className="profile-links-section">

          <span className="profile-section-label">
            CONNECT WITH {startup.name.toUpperCase()}
          </span>

          <div className="profile-links">

            {hasWebsite && (
              <a
                href={startup.website}
                target="_blank"
                rel="noreferrer"
                className="profile-social-link"
              >
                <Globe size={17} />
                Website
                <ArrowUpRight size={14} />
              </a>
            )}

            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="profile-social-link"
              >
                <FaInstagram size={18} />
                Instagram
                <ArrowUpRight size={14} />
              </a>
            )}

            {startup.contactEmail && (
              <a
                href={`mailto:${startup.contactEmail}`}
                className="profile-social-link"
              >
                <Mail size={17} />
                Email
                <ArrowUpRight size={14} />
              </a>
            )}

            {!hasWebsite && !instagramUrl && !startup.contactEmail && (
              <p className="profile-muted">
                No external links are currently available.
              </p>
            )}

          </div>

        </section>

        {/* SIMILAR STARTUPS */}
        <section className="profile-similar-section">

          <div className="profile-similar-heading">

            <div>
              <span className="profile-section-label">
                DISCOVER MORE
              </span>

              <h2>Similar Startups</h2>
            </div>

            <Link to={backLink} className="profile-explore-link">
              Explore all
              <ArrowUpRight size={15} />
            </Link>

          </div>

          <div className="profile-similar-grid">

            {similarStartups.map((item) => (

              <article
                className="profile-similar-card"
                key={`${item.source}-${item.id}`}
              >

                <div className="similar-card-top">

                  <div className="similar-card-logo">
                    {item.initials}
                  </div>

                  <span className="similar-card-location">
                    <MapPin size={11} />
                    {item.location}
                  </span>

                </div>

                <span className="similar-card-category">
                  {item.category}
                </span>

                <h3>{item.name}</h3>

                <p>{item.description}</p>

                <div className="similar-card-bottom">

                  <span className="similar-card-icon">
                    <Globe size={15} />
                  </span>

                  <Link
                    to={`/startup/${item.source}/${item.id}`}
                    className="similar-profile-btn"
                  >
                    View Profile
                    <ArrowUpRight size={14} />
                  </Link>

                </div>

              </article>

            ))}

          </div>

        </section>

      </main>

      <Footer />
    </>
  );
}

export default StartupProfile;
