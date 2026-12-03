import { Globe, Camera, Link2 } from "lucide-react";

function BusinessSocialLinks({ formData, handleChange }) {
  return (
    <section className="business-form-section">

      {/* Section Heading */}
      <div className="business-section-heading">
        <div className="business-section-icon">
          <Link2 size={24} />
        </div>

        <div>
          <h2>Online Presence</h2>
          <p>Help people discover your business online.</p>
        </div>

        <span className="business-optional-badge">
          Optional
        </span>
      </div>

      <div className="business-form-grid">

        {/* Website */}
        <div className="business-form-group">
          <label htmlFor="website">
            Business Website
          </label>

          <div className="business-input-wrapper">
            <Globe size={19} />

            <input
              id="website"
              type="url"
              name="website"
              placeholder="https://yourbusiness.com"
              value={formData.website}
              onChange={handleChange}
              maxLength={2048}
            />
          </div>

          <span className="business-field-hint">
            Enter your official business website URL.
          </span>
        </div>

        {/* Instagram */}
        <div className="business-form-group">
          <label htmlFor="instagramHandle">
            Instagram Handle
          </label>

          <div className="business-input-wrapper">
            <Camera size={19} />

            <input
              id="instagramHandle"
              type="text"
              name="instagramHandle"
              placeholder="@yourbusiness"
              value={formData.instagramHandle}
              onChange={handleChange}
              maxLength={31}
              autoComplete="off"
              pattern="@?[a-zA-Z0-9._]{1,30}"
              title="Enter a valid Instagram username"
            />
          </div>

          <span className="business-field-hint">
            Enter your business Instagram username.
          </span>
        </div>

      </div>
    </section>
  );
}

export default BusinessSocialLinks;