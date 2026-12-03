import { Building2, MapPin, AlignLeft } from "lucide-react";

function BusinessDetails({ user, formData, handleChange }) {
  return (
    <section className="business-form-section">

      {/* Section Heading */}
      <div className="business-section-heading">
        <div className="business-section-icon">
          <Building2 size={24} />
        </div>

        <div>
          <h2>Business Details</h2>
          <p>Tell us about your business.</p>
        </div>
      </div>

      <div className="business-form-grid">

        {/* Business Name */}
        <div className="business-form-group">
          <label htmlFor="businessName">
            Business Name
          </label>

          <input
            id="businessName"
            type="text"
            value={user?.businessName || ""}
            readOnly
            className="business-readonly-input"
          />

          <span className="business-field-hint">
            Automatically fetched from your account.
          </span>
        </div>

        {/* Business Type */}
        <div className="business-form-group">
          <label htmlFor="businessType">
            Business Type
          </label>

          <input
            id="businessType"
            type="text"
            value={user?.businessType || ""}
            readOnly
            className="business-readonly-input"
          />

          <span className="business-field-hint">
            Based on your registration details.
          </span>
        </div>

        {/* City */}
        <div className="business-form-group business-full-width">
          <label htmlFor="city">
            City <span className="business-required">*</span>
          </label>

          <div className="business-input-wrapper">
            <MapPin size={19} />

            <input
              id="city"
              type="text"
              name="city"
              placeholder="e.g. Ahmedabad"
              value={formData.city}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>
        </div>

        {/* Short Description */}
        <div className="business-form-group business-full-width">

          <label htmlFor="shortDescription">
            <AlignLeft size={16} />
            Short Description
            <span className="business-required">*</span>
          </label>

          <textarea
            id="shortDescription"
            name="shortDescription"
            placeholder="Describe what your business does..."
            value={formData.shortDescription}
            onChange={handleChange}
            maxLength={80}
            rows={3}
            required
          />

          <div className="business-description-footer">

            <span className="business-field-hint">
              Keep it short, clear and meaningful.
            </span>

            <span
              className={`business-character-count ${
                formData.shortDescription.length >= 80
                  ? "business-count-limit"
                  : ""
              }`}
            >
              {formData.shortDescription.length}/80
            </span>

          </div>
        </div>

      </div>
    </section>
  );
}

export default BusinessDetails;