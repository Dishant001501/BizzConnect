import { useEffect, useRef, useState } from "react";

import {
    X,
    Building2,
    Eye,
    Pencil,
    CheckCircle2,
    AlertTriangle,
    Power,
    Trash2,
    LoaderCircle,
} from "lucide-react";

import "../Styles/BusinessActionModal.css";

const businessTypes = [
    "Product Based",
    "Service Based",
    "Product and Service Based",
    "Other",
];

const modalConfig = {
    view: {
        title: "Business Details",
        description: "Review complete business information.",
        icon: Eye,
    },
    edit: {
        title: "Edit Business",
        description: "Update business listing information.",
        icon: Pencil,
        button: "Save Changes",
    },
    approve: {
        title: "Approve Business",
        description: "Approve this business for public listing.",
        icon: CheckCircle2,
        button: "Approve Business",
    },
    reject: {
        title: "Reject Business",
        description: "Provide a reason for rejecting this business.",
        icon: AlertTriangle,
        button: "Reject Business",
    },
    activate: {
        title: "Activate Business",
        description: "Restore this approved business's visibility.",
        icon: Power,
        button: "Activate Business",
    },
    deactivate: {
        title: "Deactivate Business",
        description: "Hide this business from public listings.",
        icon: Power,
        button: "Deactivate Business",
    },
    delete: {
        title: "Delete Business",
        description: "This action cannot be undone.",
        icon: Trash2,
        button: "Delete Business",
    },
};

function BusinessActionModal({
    type,
    business,
    onClose,
    onConfirm,
    submitting,
    error,
}) {

    const dialogRef = useRef(null);

    const config = modalConfig[type];
    const Icon = config.icon;

    const isDanger = [
        "reject",
        "delete",
        "deactivate",
    ].includes(type);

    const [reason, setReason] = useState("");

    const [formData, setFormData] = useState({
        businessName: business.businessName || "",
        businessType: business.businessType || "",
        city: business.city || "",
        shortDescription: business.shortDescription || "",
        website: business.website || "",
        instagramHandle: business.instagramHandle || "",
        logo: business.logo || "",
    });

    useEffect(() => {

        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog?.open) {
                dialog.close();
            }
        };

    }, []);

    // HANDLE EDIT INPUTS

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

    };

    // HANDLE FORM SUBMISSION

    const handleSubmit = (event) => {

        event.preventDefault();

        if (submitting) return;

        if (type === "edit") {

            const cleanedData = Object.fromEntries(
                Object.entries(formData).map(
                    ([key, value]) => [key, value.trim()]
                )
            );

            onConfirm(cleanedData);

        } else if (type === "reject") {

            if (!reason.trim()) return;

            onConfirm({
                reason: reason.trim(),
            });

        } else {

            onConfirm();

        }

    };

    // FORMAT DATE

    const formatDate = (value) => {

        if (!value) return "Not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleString("en-IN");

    };

    // BUSINESS DETAILS

    const businessDetails = [
        {
            label: "Business Name",
            value: business.businessName,
        },
        {
            label: "Business Type",
            value: business.businessType,
        },
        {
            label: "City",
            value: business.city,
        },
        {
            label: "Approval Status",
            value: business.approvalStatus,
        },
        {
            label: "Account Status",
            value: business.isActive ? "Active" : "Inactive",
        },
        {
            label: "Owner Name",
            value: business.verificationContact?.fullName,
        },
        {
            label: "Email Address",
            value: business.verificationContact?.email,
        },
        {
            label: "Phone Number",
            value: business.verificationContact?.phone,
        },
        {
            label: "Website",
            value: business.website,
        },
        {
            label: "Instagram",
            value: business.instagramHandle,
        },
        {
            label: "Logo URL",
            value: business.logo,
        },
        {
            label: "Registered At",
            value: formatDate(business.createdAt),
        },
        {
            label: "Approved By",
            value: business.approvedBy,
        },
        {
            label: "Approved At",
            value: formatDate(business.approvedAt),
        },
        {
            label: "Business ID",
            value: business._id,
        },
    ];

    return (

        <dialog
            ref={dialogRef}
            className="bam-dialog"
            aria-labelledby="bam-title"
            onCancel={(event) => {
                event.preventDefault();

                if (!submitting) {
                    onClose();
                }
            }}
        >

            {/* MODAL HEADER */}

            <div className="bam-header">

                <div
                    className={`bam-header-icon ${
                        isDanger ? "bam-icon-danger" : ""
                    }`}
                >
                    <Icon size={24} />
                </div>

                <div className="bam-heading">

                    <h2 id="bam-title">
                        {config.title}
                    </h2>

                    <p>{config.description}</p>

                </div>

                <button
                    type="button"
                    className="bam-close"
                    onClick={onClose}
                    disabled={submitting}
                    aria-label="Close modal"
                >
                    <X size={21} />
                </button>

            </div>

            <form onSubmit={handleSubmit}>

                <div className="bam-content">

                    {/* SELECTED BUSINESS */}

                    <div className="bam-business-preview">

                        <div className="bam-business-avatar">

                            {business.initials || (
                                <Building2 size={23} />
                            )}

                        </div>

                        <div>

                            <h3>{business.businessName}</h3>

                            <p>
                                {business.businessType}
                                {" - "}
                                {business.city}
                            </p>

                        </div>

                    </div>

                    {/* VIEW BUSINESS */}

                    {type === "view" && (

                        <>

                            <div className="bam-details-grid">

                                {businessDetails.map((item) => (

                                    <div
                                        key={item.label}
                                        className="bam-detail-item"
                                    >

                                        <span>{item.label}</span>

                                        <p>
                                            {item.value || "Not available"}
                                        </p>

                                    </div>

                                ))}

                            </div>

                            <div className="bam-description">

                                <h4>Business Description</h4>

                                <p>
                                    {business.shortDescription ||
                                        "No description available"}
                                </p>

                            </div>

                            {business.rejectionReason && (

                                <div className="bam-warning">

                                    <AlertTriangle size={19} />

                                    <p>
                                        Rejection Reason:{" "}
                                        {business.rejectionReason}
                                    </p>

                                </div>

                            )}

                        </>

                    )}

                    {/* EDIT BUSINESS */}

                    {type === "edit" && (

                        <div className="bam-form-grid">

                            <div className="bam-field">

                                <label htmlFor="bam-name">
                                    Business Name
                                </label>

                                <input
                                    id="bam-name"
                                    type="text"
                                    name="businessName"
                                    value={formData.businessName}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />

                            </div>

                            <div className="bam-field">

                                <label htmlFor="bam-type">
                                    Business Type
                                </label>

                                <select
                                    id="bam-type"
                                    name="businessType"
                                    value={formData.businessType}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select Business Type
                                    </option>

                                    {businessTypes.map((item) => (

                                        <option
                                            key={item}
                                            value={item}
                                        >
                                            {item}
                                        </option>

                                    ))}

                                </select>

                            </div>

                            <div className="bam-field bam-full-width">

                                <label htmlFor="bam-city">
                                    City
                                </label>

                                <input
                                    id="bam-city"
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />

                            </div>

                            <div className="bam-field bam-full-width">

                                <label htmlFor="bam-description">
                                    Short Description
                                </label>

                                <textarea
                                    id="bam-description"
                                    name="shortDescription"
                                    value={formData.shortDescription}
                                    onChange={handleChange}
                                    maxLength={80}
                                    rows={3}
                                    required
                                />

                                <small>
                                    {formData.shortDescription.length}/80
                                    characters
                                </small>

                            </div>

                            <div className="bam-field bam-full-width">

                                <label htmlFor="bam-website">
                                    Website
                                </label>

                                <input
                                    id="bam-website"
                                    type="url"
                                    name="website"
                                    value={formData.website}
                                    onChange={handleChange}
                                    placeholder="https://example.com"
                                />

                            </div>

                            <div className="bam-field bam-full-width">

                                <label htmlFor="bam-instagram">
                                    Instagram Handle
                                </label>

                                <input
                                    id="bam-instagram"
                                    type="text"
                                    name="instagramHandle"
                                    value={formData.instagramHandle}
                                    onChange={handleChange}
                                />

                            </div>

                            <div className="bam-field bam-full-width">

                                <label htmlFor="bam-logo">
                                    Logo URL
                                </label>

                                <input
                                    id="bam-logo"
                                    type="url"
                                    name="logo"
                                    value={formData.logo}
                                    onChange={handleChange}
                                />

                            </div>

                        </div>

                    )}

                    {/* APPROVE CONFIRMATION */}

                    {type === "approve" && (

                        <div className="bam-message">

                            <CheckCircle2 size={22} />

                            <p>
                                Are you sure you want to approve
                                this business? Approved and active
                                businesses are eligible for public
                                listing on BizzConnect.
                            </p>

                        </div>

                    )}

                    {/* REJECTION FORM */}

                    {type === "reject" && (

                        <div className="bam-field">

                            <label htmlFor="bam-reason">
                                Rejection Reason *
                            </label>

                            <textarea
                                id="bam-reason"
                                value={reason}
                                onChange={(event) =>
                                    setReason(event.target.value)
                                }
                                placeholder="Enter the reason for rejection..."
                                rows={4}
                                required
                            />

                            <small>
                                This reason can be displayed to
                                the business owner.
                            </small>

                        </div>

                    )}

                    {/* ACTIVATE CONFIRMATION */}

                    {type === "activate" && (

                        <div className="bam-message">

                            <Power size={22} />

                            <p>
                                Are you sure you want to activate
                                this business?
                            </p>

                        </div>

                    )}

                    {/* DEACTIVATE CONFIRMATION */}

                    {type === "deactivate" && (

                        <div className="bam-warning">

                            <AlertTriangle size={22} />

                            <p>
                                This business will become inactive.
                                Its approval status will remain
                                unchanged.
                            </p>

                        </div>

                    )}

                    {/* DELETE CONFIRMATION */}

                    {type === "delete" && (

                        <div className="bam-warning">

                            <AlertTriangle size={23} />

                            <p>
                                Are you sure you want to permanently
                                delete this business? This action
                                cannot be undone.
                            </p>

                        </div>

                    )}

                    {/* ERROR MESSAGE */}

                    {error && (

                        <div
                            className="bam-warning"
                            role="alert"
                        >
                            <AlertTriangle size={20} />
                            <p>{error}</p>
                        </div>

                    )}

                </div>

                {/* MODAL FOOTER */}

                <div className="bam-footer">

                    <button
                        type="button"
                        className="bam-cancel-btn"
                        onClick={onClose}
                        disabled={submitting}
                    >
                        {type === "view" ? "Close" : "Cancel"}
                    </button>

                    {type !== "view" && (

                        <button
                            type="submit"
                            className={`bam-confirm-btn ${
                                isDanger
                                    ? "bam-confirm-danger"
                                    : ""
                            }`}
                            disabled={
                                submitting ||
                                (type === "reject" && !reason.trim())
                            }
                        >

                            {submitting ? (

                                <>
                                    <LoaderCircle
                                        size={18}
                                        className="bam-spinner"
                                    />
                                    Processing...
                                </>

                            ) : (

                                config.button

                            )}

                        </button>

                    )}

                </div>

            </form>

        </dialog>

    );

}

export default BusinessActionModal;