import {
  ShieldCheck,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
} from "lucide-react";

function VerificationContact({ user, formData, handleChange }) {
  const handlePhoneChange = (e) => {
    const value = e.target.value
      .replace(/\D/g, "")
      .slice(0, 10);

    handleChange({
      target: {
        name: "phone",
        value,
      },
    });
  };

  return (
    <section className="business-form-section">

      {/* Section Heading */}
      <div className="business-section-heading">
        <div className="business-section-icon">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h2>Verification Contact</h2>
          <p>Provide your contact information.</p>
        </div>
      </div>

      <div className="business-form-grid">

        {/* Owner Name */}
        <div className="business-form-group">
          <label htmlFor="ownerName">
            Full Name
          </label>

          <div className="business-input-wrapper">
            <UserRound size={19} />

            <input
              id="ownerName"
              type="text"
              value={user?.name || ""}
              readOnly
              className="business-readonly-input"
            />
          </div>

          <span className="business-field-hint">
            Automatically fetched from your account.
          </span>
        </div>

        {/* Work Email */}
        <div className="business-form-group">
          <label htmlFor="workEmail">
            Work Email
          </label>

          <div className="business-input-wrapper">
            <Mail size={19} />

            <input
              id="workEmail"
              type="email"
              value={user?.email || ""}
              readOnly
              className="business-readonly-input"
            />
          </div>

          <span className="business-field-hint">
            Your registered email address.
          </span>
        </div>

        {/* Phone Number */}
        <div className="business-form-group business-full-width">

          <label htmlFor="phone">
            Phone Number
            <span className="business-required">*</span>
          </label>

          <div className="business-input-wrapper business-phone-wrapper">

            <Phone size={19} />

            <span className="business-country-code">
              +91
            </span>

            <input
              id="phone"
              type="tel"
              name="phone"
              placeholder="Enter your 10-digit mobile number"
              value={formData.phone}
              onChange={handlePhoneChange}
              maxLength={10}
              inputMode="numeric"
              autoComplete="tel-national"
              pattern="[6-9][0-9]{9}"
              title="Enter a valid 10-digit Indian mobile number"
              required
            />

          </div>

          <span className="business-field-hint">
            Enter a valid Indian mobile number.
          </span>

        </div>

      </div>

      {/* Privacy Information */}
      <div className="business-privacy-notice">

        <div className="business-privacy-icon">
          <LockKeyhole size={20} />
        </div>

        <div>
          <h4>Your information stays private</h4>

          <p>
            Your contact details will not be displayed
            publicly on your business profile.
          </p>
        </div>

      </div>

    </section>
  );
}

export default VerificationContact;