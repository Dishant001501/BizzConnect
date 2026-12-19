import {
    Eye,
    Check,
    X,
    Power,
    Trash2,
    Lightbulb,
    Heart,
} from "lucide-react";

import "../Styles/BusinessTable.css";

// ========================================
// PROBLEM TABLE COMPONENT
// ========================================

function ProblemTable({
    problems = [],
    onView,
    onApprove,
    onReject,
    onToggleStatus,
    onDelete,
    disabled = false,
}) {

    // ========================================
    // FORMAT DATE
    // ========================================

    const formatDate = (value) => {

        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "—";
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    };

    return (

        <div className="business-table-wrapper problem-table-wrapper">

            <table className="business-table problem-table">

                {/* TABLE HEADER */}

                <thead>

                    <tr>
                        <th>Problem Title</th>
                        <th>Category</th>
                        <th>Region</th>
                        <th>Likes</th>
                        <th>Approval</th>
                        <th>Status</th>
                        <th>Submitted</th>
                        <th>Actions</th>
                    </tr>

                </thead>

                {/* TABLE BODY */}

                <tbody>

                    {problems.map((problem) => {

                        const approvalStatus =
                            problem.approvalStatus || "pending";

                        const isActive =
                            approvalStatus === "approved" &&
                            problem.isActive === true;

                        return (

                            <tr key={problem._id}>

                                {/* PROBLEM TITLE */}

                                <td data-label="Problem Title">

                                    <div className="business-table-name">

                                        <div className="business-table-avatar">

                                            <Lightbulb size={20} />

                                        </div>

                                        <div className="business-table-name-info">

                                            <h4 title={problem.title}>
                                                {problem.title}
                                            </h4>

                                            <p
                                                className="problem-table-description"
                                                title={problem.description}
                                            >
                                                {problem.description ||
                                                    "No description"}
                                            </p>

                                        </div>

                                    </div>

                                </td>

                                {/* CATEGORY */}

                                <td data-label="Category">

                                    {problem.category || "—"}

                                </td>

                                {/* REGION */}

                                <td data-label="Region">

                                    {problem.region ||
                                        "Not Specified"}

                                </td>

                                {/* LIKES */}

                                <td data-label="Likes">

                                    <div className="problem-table-likes">

                                        <Heart size={15} />

                                        <span>
                                            {problem.likesCount ?? 0}
                                        </span>

                                    </div>

                                </td>

                                {/* APPROVAL STATUS */}

                                <td data-label="Approval">

                                    <span
                                        className={`business-approval-badge business-approval-${approvalStatus}`}
                                    >

                                        <span className="business-status-dot" />

                                        {approvalStatus}

                                    </span>

                                </td>

                                {/* ACTIVE STATUS */}

                                <td data-label="Status">

                                    <span
                                        className={`business-active-badge ${
                                            isActive
                                                ? "business-active"
                                                : "business-inactive"
                                        }`}
                                    >

                                        <span className="business-status-dot" />

                                        {isActive
                                            ? "Active"
                                            : "Inactive"}

                                    </span>

                                </td>

                                {/* SUBMITTED DATE */}

                                <td data-label="Submitted">

                                    {formatDate(problem.createdAt)}

                                </td>

                                {/* ACTION BUTTONS */}

                                <td data-label="Actions">

                                    <div className="business-table-actions">

                                        {/* VIEW PROBLEM */}

                                        <button
                                            type="button"
                                            className="business-action-btn business-action-view"
                                            title="View problem"
                                            aria-label="View problem"
                                            disabled={disabled || !onView}
                                            onClick={() =>
                                                onView?.(problem)
                                            }
                                        >

                                            <Eye size={16} />

                                        </button>

                                        {/* APPROVE PROBLEM */}

                                        {approvalStatus !== "approved" && (

                                            <button
                                                type="button"
                                                className="business-action-btn business-action-approve"
                                                title="Approve problem"
                                                aria-label="Approve problem"
                                                disabled={
                                                    disabled || !onApprove
                                                }
                                                onClick={() =>
                                                    onApprove?.(problem)
                                                }
                                            >

                                                <Check size={17} />

                                            </button>

                                        )}

                                        {/* REJECT PROBLEM */}

                                        {approvalStatus !== "rejected" && (

                                            <button
                                                type="button"
                                                className="business-action-btn business-action-reject"
                                                title="Reject problem"
                                                aria-label="Reject problem"
                                                disabled={
                                                    disabled || !onReject
                                                }
                                                onClick={() =>
                                                    onReject?.(problem)
                                                }
                                            >

                                                <X size={17} />

                                            </button>

                                        )}

                                        {/* ACTIVATE / DEACTIVATE */}

                                        <button
                                            type="button"
                                            className={`business-action-btn ${
                                                isActive
                                                    ? "business-action-deactivate"
                                                    : "business-action-activate"
                                            }`}
                                            title={
                                                approvalStatus !== "approved"
                                                    ? "Approve problem first"
                                                    : isActive
                                                        ? "Deactivate problem"
                                                        : "Activate problem"
                                            }
                                            aria-label={
                                                isActive
                                                    ? "Deactivate problem"
                                                    : "Activate problem"
                                            }
                                            disabled={
                                                disabled ||
                                                !onToggleStatus ||
                                                approvalStatus !== "approved"
                                            }
                                            onClick={() =>
                                                onToggleStatus?.(problem)
                                            }
                                        >

                                            <Power size={16} />

                                        </button>

                                        {/* DELETE PROBLEM */}

                                        <button
                                            type="button"
                                            className="business-action-btn business-action-delete"
                                            title="Delete problem"
                                            aria-label="Delete problem"
                                            disabled={disabled || !onDelete}
                                            onClick={() =>
                                                onDelete?.(problem)
                                            }
                                        >

                                            <Trash2 size={16} />

                                        </button>

                                    </div>

                                </td>

                            </tr>

                        );

                    })}

                </tbody>

            </table>

        </div>

    );

}

export default ProblemTable;