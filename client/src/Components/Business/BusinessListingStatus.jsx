import { Link } from "react-router-dom";

import {
  Clock3,
  CheckCircle2,
  XCircle,
  EyeOff,
  AlertCircle,
  ArrowUpRight,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import "../../Styles/BusinessListingStatus.css";

// ========================================
// BUSINESS STATUS CONFIGURATION
// ========================================

const getBusinessStatus = (business) => {

  if (business.approvalStatus === "pending") {
    return {
      type: "pending",
      icon: Clock3,
      label: "UNDER REVIEW",
      title: "Pending Approval",
      description:
        "Your business has been submitted successfully and is awaiting admin approval.",
      note:
        "Your business will become publicly visible once it has been approved and activated by our admin team.",
    };
  }

  if (business.approvalStatus === "rejected") {
    return {
      type: "rejected",
      icon: XCircle,
      label: "NOT APPROVED",
      title: "Business Rejected",
      description:
        "Unfortunately, your business listing has not been approved.",
      note:
        "Your business is not visible in the public directory.",
    };
  }

  if (business.approvalStatus === "approved") {

    if (business.isActive === true) {
      return {
        type: "approved",
        icon: CheckCircle2,
        label: "LIVE ON BIZZCONNECT",
        title: "Business Approved!",
        description:
          "Congratulations! Your business is now approved and live on BizzConnect.",
        note:
          "Your business is visible to visitors in our public business directory.",
      };
    }

    return {
      type: "inactive",
      icon: EyeOff,
      label: "CURRENTLY HIDDEN",
      title: "Business Inactive",
      description:
        "Your business is approved but is currently inactive.",
      note:
        "Your business will not appear on the Explore page until it is reactivated by the admin.",
    };
  }

  // Unknown or unavailable approval status

  return {
    type: "unknown",
    icon: AlertCircle,
    label: "STATUS UNAVAILABLE",
    title: "Business Status Unavailable",
    description:
      "We are currently unable to determine your business approval status.",
    note:
      "Please refresh your status and try again.",
  };
};

// ========================================
// BUSINESS LISTING STATUS COMPONENT
// ========================================

function BusinessListingStatus({
  business,
  onRefresh,
}) {

  const status = getBusinessStatus(business);

  const StatusIcon = status.icon;

  return (
    <main className="business-listing-status-page">

      <section
        className={`business-listing-status-card bls-${status.type}`}
        aria-labelledby="business-listing-status-title"
      >

        {/* STATUS ICON */}

        <div className="bls-status-icon">
          <StatusIcon size={42} strokeWidth={1.8} />
        </div>

        {/* STATUS LABEL */}

        <span className="bls-status-label">
          <span className="bls-status-dot"></span>
          {status.label}
        </span>

        {/* STATUS TITLE */}

        <h1 id="business-listing-status-title">
          {status.title}
        </h1>

        <p className="bls-description">
          {status.description}
        </p>

        {/* BUSINESS PREVIEW */}

        <div className="bls-business-preview">

          <div className="bls-business-initials">
            {business.initials || "B"}
          </div>

          <div className="bls-business-info">

            <h3>{business.businessName}</h3>

            <p>
              {business.businessType}
              {" · "}
              {business.city}
            </p>

          </div>

        </div>

        {/* REJECTION REASON */}

        {status.type === "rejected" && (
          <div className="bls-rejection-reason">

            <AlertCircle size={21} />

            <div>

              <h4>Rejection Reason</h4>

              <p>
                {business.rejectionReason ||
                  "No rejection reason was provided."}
              </p>

            </div>

          </div>
        )}

        {/* STATUS INFORMATION */}

        <div className="bls-information">

          <ShieldCheck size={21} />

          <p>{status.note}</p>

        </div>

        {/* PRIMARY BUTTON */}

        <Link
          to="/explore"
          className="bls-primary-button"
        >
          Explore Businesses
          <ArrowUpRight size={19} />
        </Link>

        {/* REFRESH STATUS BUTTON */}

        <button
          type="button"
          className="bls-refresh-button"
          onClick={onRefresh}
          disabled={!onRefresh}
        >
          <RefreshCw size={15} />
          Refresh Status
        </button>

        {/* HOME LINK */}

        <Link
          to="/"
          className="bls-home-link"
        >
          Back to Home
        </Link>

      </section>

    </main>
  );
}

export default BusinessListingStatus;