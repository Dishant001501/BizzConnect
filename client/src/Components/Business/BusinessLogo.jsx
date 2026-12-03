import { useState } from "react";
import { Image, Link2, X } from "lucide-react";

function BusinessLogo({ user, formData, handleChange }) {
  const [failedLogo, setFailedLogo] = useState("");

  // Generate initials from business name
  const getInitials = (name) => {
    const words = (name || "").trim().split(/\s+/).filter(Boolean);

    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }

    return words[0]?.substring(0, 2).toUpperCase() || "B";
  };

  const initials = getInitials(user?.businessName);

  const logoUrl = formData.logo.trim();

  const isValidLogoUrl = (() => {
    try {
      const url = new URL(logoUrl);

      return (
        ["http:", "https:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  })();

  const showLogo =
    isValidLogoUrl && failedLogo !== logoUrl;

  const removeLogo = () => {
    setFailedLogo("");

    handleChange({
      target: {
        name: "logo",
        value: "",
      },
    });
  };

  return (
    <section className="business-form-section">

      {/* Section Heading */}
      <div className="business-section-heading">
        <div className="business-section-icon">
          <Image size={24} />
        </div>

        <div>
          <h2>Business Logo</h2>
          <p>Give your business a visual identity.</p>
        </div>

        <span className="business-optional-badge">
          Optional
        </span>
      </div>

      {/* Logo Preview */}
      <div className="business-logo-container">

        <div className="business-logo-preview">
          {showLogo ? (
            <img
              src={logoUrl}
              alt={`${user?.businessName || "Business"} logo`}
              referrerPolicy="no-referrer"
              onError={() => setFailedLogo(logoUrl)}
            />
          ) : (
            <span className="business-logo-initials">
              {initials}
            </span>
          )}
        </div>

        <div className="business-logo-info">

          <h3>{user?.businessName || "Your Business"}</h3>

          <p>
            {showLogo
              ? "Your business logo preview."
              : "Your business initials will be displayed if no logo is available."}
          </p>

          {formData.logo && (
            <button
              type="button"
              className="business-remove-logo"
              onClick={removeLogo}
            >
              <X size={15} />
              Remove Logo
            </button>
          )}

        </div>
      </div>

      {/* Logo URL */}
      <div className="business-form-group">

        <label htmlFor="logo">Logo URL</label>

        <div className="business-input-wrapper">
          <Link2 size={19} />

          <input
            id="logo"
            type="url"
            name="logo"
            placeholder="https://example.com/logo.png"
            value={formData.logo}
            onChange={handleChange}
            maxLength={2048}
          />
        </div>

        <span className="business-field-hint">
          Enter a direct URL to your business logo.
        </span>

        {logoUrl && (!isValidLogoUrl || failedLogo === logoUrl) && (
          <span className="business-field-error">
            {!isValidLogoUrl
              ? "Please enter a valid HTTP or HTTPS URL."
              : "Unable to load logo. Please check the image URL."}
          </span>
        )}

      </div>

    </section>
  );
}

export default BusinessLogo;