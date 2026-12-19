import { useEffect, useRef, useState } from "react";

import {
    X,
    Lightbulb,
    Eye,
    CheckCircle2,
    AlertTriangle,
    Power,
    Trash2,
    LoaderCircle,
} from "lucide-react";

import "../Styles/BusinessActionModal.css";

// ========================================
// MODAL CONFIGURATION
// ========================================

const modalConfig = {

    view: {
        title: "Problem Details",
        description: "Review complete problem information.",
        icon: Eye,
    },

    approve: {
        title: "Approve Problem",
        description: "Approve this problem for public listing.",
        icon: CheckCircle2,
        button: "Approve Problem",
        message:
            "This problem will become visible on the main BizzConnect website.",
    },

    reject: {
        title: "Reject Problem",
        description: "Provide a reason for rejecting this problem.",
        icon: AlertTriangle,
        button: "Reject Problem",
    },

    activate: {
        title: "Activate Problem",
        description: "Restore this approved problem's visibility.",
        icon: Power,
        button: "Activate Problem",
        message:
            "This approved problem will become publicly visible again.",
    },

    deactivate: {
        title: "Deactivate Problem",
        description: "Hide this problem from public listings.",
        icon: Power,
        button: "Deactivate Problem",
        message:
            "This problem will become inactive. Its approval status and likes will remain unchanged.",
    },

    delete: {
        title: "Delete Problem",
        description: "This action cannot be undone.",
        icon: Trash2,
        button: "Delete Problem",
        message:
            "Are you sure you want to permanently delete this problem? All its associated likes will also be removed.",
    },

};

// ========================================
// PROBLEM ACTION MODAL
// ========================================

function ProblemActionModal({
    type,
    problem,
    onClose,
    onConfirm,
    submitting = false,
    error = "",
}) {

    const dialogRef = useRef(null);

    const submitLock = useRef(false);

    const [reason, setReason] = useState("");

    const config = modalConfig[type];

    const Icon = config.icon;

    const isDanger = [
        "reject",
        "delete",
        "deactivate",
    ].includes(type);

    // ========================================
    // OPEN AND CLOSE DIALOG
    // ========================================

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

    // ========================================
    // FORMAT DATE
    // ========================================

    const formatDate = (value) => {

        if (!value) return "Not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleString("en-IN");

    };

    // ========================================
    // HANDLE FORM SUBMISSION
    // ========================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (
            submitting ||
            submitLock.current ||
            type === "view"
        ) {
            return;
        }

        if (
            type === "reject" &&
            (!reason.trim() || reason.trim().length > 500)
        ) {
            return;
        }

        submitLock.current = true;

        try {

            if (type === "reject") {

                await onConfirm({
                    reason: reason.trim(),
                });

            } else {

                await onConfirm();

            }

        } finally {

            submitLock.current = false;

        }

    };

    // ========================================
    // PROBLEM DETAILS
    // ========================================

    const problemDetails = [

        {
            label: "Problem Title",
            value: problem.title,
        },

        {
            label: "Category",
            value: problem.category,
        },

        {
            label: "Region",
            value: problem.region || "Not Specified",
        },

        {
            label: "Approval Status",
            value: problem.approvalStatus || "pending",
        },

        {
            label: "Visibility Status",
            value:
                problem.approvalStatus === "approved" &&
                problem.isActive
                    ? "Active"
                    : "Inactive",
        },

        {
            label: "Total Likes",
            value: String(problem.likesCount ?? 0),
        },

        {
            label: "Submitted At",
            value: formatDate(problem.createdAt),
        },

        {
            label: "Last Updated",
            value: formatDate(problem.updatedAt),
        },

        {
            label: "Submitted By (User ID)",
            value:
                typeof problem.createdBy === "object"
                    ? problem.createdBy?._id
                    : problem.createdBy,
        },

        {
            label: "Approved By",
            value: problem.approvedBy,
        },

        {
            label: "Approved At",
            value: formatDate(problem.approvedAt),
        },

        {
            label: "Problem ID",
            value: problem._id,
        },

    ];

    // ========================================
    // MODAL UI
    // ========================================

    return (

        <dialog
            ref={dialogRef}
            className="bam-dialog problem-action-dialog"
            aria-labelledby="problem-modal-title"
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

                    <h2 id="problem-modal-title">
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

                    {/* SELECTED PROBLEM */}

                    <div className="bam-business-preview">

                        <div className="bam-business-avatar">

                            <Lightbulb size={24} />

                        </div>

                        <div>

                            <h3>{problem.title}</h3>

                            <p>
                                {problem.category}
                                {" - "}
                                {problem.region || "Not Specified"}
                            </p>

                        </div>

                    </div>

                    {/* VIEW PROBLEM DETAILS */}

                    {type === "view" && (

                        <>

                            <div className="bam-details-grid">

                                {problemDetails.map((item) => (

                                    <div
                                        key={item.label}
                                        className="bam-detail-item"
                                    >

                                        <span>
                                            {item.label}
                                        </span>

                                        <p>
                                            {item.value ||
                                                "Not available"}
                                        </p>

                                    </div>

                                ))}

                            </div>

                            <div className="bam-description">

                                <h4>
                                    Problem Description
                                </h4>

                                <p
                                    style={{
                                        whiteSpace: "pre-wrap",
                                        overflowWrap: "anywhere",
                                    }}
                                >

                                    {problem.description ||
                                        "No description available"}

                                </p>

                            </div>

                            {problem.rejectionReason && (

                                <div className="bam-warning">

                                    <AlertTriangle size={19} />

                                    <p>

                                        <strong>
                                            Rejection Reason:
                                        </strong>

                                        {" "}

                                        {problem.rejectionReason}

                                    </p>

                                </div>

                            )}

                        </>

                    )}

                    {/* REJECTION REASON */}

                    {type === "reject" && (

                        <div className="bam-field">

                            <label htmlFor="problem-reject-reason">
                                Rejection Reason *
                            </label>

                            <textarea
                                id="problem-reject-reason"
                                value={reason}
                                onChange={(event) =>
                                    setReason(event.target.value)
                                }
                                placeholder="Enter the reason for rejection..."
                                rows={5}
                                maxLength={500}
                                disabled={submitting}
                                required
                            />

                            <small>
                                {reason.length}/500 characters
                            </small>

                        </div>

                    )}

                    {/* ACTION CONFIRMATION */}

                    {config.message && (

                        <div
                            className={
                                isDanger
                                    ? "bam-warning"
                                    : "bam-message"
                            }
                        >

                            {isDanger ? (

                                <AlertTriangle size={22} />

                            ) : (

                                <Icon size={22} />

                            )}

                            <p>{config.message}</p>

                        </div>

                    )}

                    {/* API ERROR MESSAGE */}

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

                        {type === "view"
                            ? "Close"
                            : "Cancel"}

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
                                (
                                    type === "reject" &&
                                    !reason.trim()
                                )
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

export default ProblemActionModal;