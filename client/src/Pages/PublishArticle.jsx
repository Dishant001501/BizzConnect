import { useEffect } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  PenLine,
} from "lucide-react";

import Footer from "../Components/Footer.jsx";

import "../Styles/PublishArticle.css";

// EDITORIAL EMAIL

const EDITORIAL_EMAIL =
  import.meta.env.VITE_EDITORIAL_EMAIL?.trim();

const emailSubject = encodeURIComponent(
  "Document Submission - Bizzconnect"
);

const emailBody = encodeURIComponent(
  `Hello Bizzconnect Team,

I would like to share a document for your editorial platform.

Name:
Document Title:
Brief Description:

Please find my document attached.

Thank you.`
);

const emailLink = EDITORIAL_EMAIL
  ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      EDITORIAL_EMAIL
    )}&su=${emailSubject}&body=${emailBody}`
  : null;

// MAIN PAGE

function PublishArticle() {

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  return (
    <>
      <main className="contributor-page">

        <div className="contributor-container">

          {/* BACK BUTTON */}

          <Link
            to="/pr-hub"
            className="contributor-back"
          >
            <ArrowLeft size={16} />
            Back to PR Hub
          </Link>

          {/* PAGE HEADING */}

          <header className="contributor-header page-content-enter">

            <div className="contributor-eyebrow">
              <span className="contributor-dot" />
              BIZZCONNECT / CONTRIBUTOR STUDIO
            </div>

            <h1>
              Share your <em>story.</em>
            </h1>

            <p>
              Your ideas deserve to be heard.
              Choose how you want to contribute.
            </p>

          </header>

          {/* CONTRIBUTION OPTIONS */}

          <div className="contributor-grid page-content-enter">

            {/* SHARE YOUR DOCUMENT */}

            <article className="contributor-card contributor-card--light">

              <div className="contributor-icon">

                <FileText
                  size={27}
                  strokeWidth={1.7}
                />

              </div>

              <span className="contributor-card-label">
                01 / DOCUMENT SUBMISSION
              </span>

              <h2>
                Share Your Document.
              </h2>

              <p>
                Already have an article, research
                document or story? Share it directly
                with our editorial team via email.
              </p>

              <div className="contributor-card-bottom">

                {emailLink ? (
                  <a
                    href={emailLink}
                    className="contributor-button"
                  >
                    Share Your Document
                    <ArrowUpRight size={19} />
                  </a>
                ) : (
                  <>
                    <button
                      type="button"
                      className="contributor-button"
                      disabled
                    >
                      Share Your Document
                      <ArrowUpRight size={19} />
                    </button>

                    <small>
                      Submission email is not configured yet.
                    </small>
                  </>
                )}

              </div>

            </article>

            {/* WRITE FOR US */}

            <article className="contributor-card contributor-card--dark">

              <div className="contributor-icon">

                <PenLine
                  size={27}
                  strokeWidth={1.7}
                />

              </div>

              <span className="contributor-card-label">
                02 / BECOME A CONTRIBUTOR
              </span>

              <h2>
                Write for Us.
              </h2>

              <p>
                Have a unique perspective or an idea
                worth sharing? Connect with our team
                and become a contributor.
              </p>

              <div className="contributor-card-bottom">

                <Link
                  to="/contact"
                  className="contributor-button"
                >
                  Write for Us
                  <ArrowUpRight size={19} />
                </Link>

              </div>

            </article>

          </div>

          {/* BOTTOM NOTE */}

          <div className="contributor-note page-content-enter">

            <span />

            <p>
              All submissions are subject to editorial
              review.
            </p>

            <span />

          </div>

        </div>

      </main>

      <Footer />

    </>
  );
}

export default PublishArticle;