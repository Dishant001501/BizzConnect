import {
    Eye,
    Check,
    X,
    Power,
    Trash2,
    Building2,
} from "lucide-react";

import "../Styles/BusinessTable.css";
function BusinessTable({
    businesses,
    onView,
    onApprove,
    onReject,
    onToggleStatus,
    onDelete,
}) {

    const formatDate = (date) => {

        if (!date) return "—";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "—";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    };

    return (

        <div className="business-table-wrapper">

            <table className="business-table">

                <thead>

                    <tr>
                        <th>Business Name</th>
                        <th>Business Type</th>
                        <th>City</th>
                        <th>Approval</th>
                        <th>Status</th>
                        <th>Registered</th>
                        <th>Actions</th>
                    </tr>

                </thead>

                <tbody>

                    {businesses.map((business) => {

                        const approvalStatus =
                            business.approvalStatus || "pending";

                        return (

                            <tr key={business._id}>

                                {/* BUSINESS NAME */}

                                <td>

                                    <div className="business-table-name">

                                        <div className="business-table-avatar">

                                            {business.initials ? (
                                                business.initials
                                            ) : (
                                                <Building2 size={19} />
                                            )}

                                        </div>

                                        <div className="business-table-name-info">

                                            <h4>
                                                {business.businessName}
                                            </h4>

                                            <p>
                                                {business.verificationContact?.email ||
                                                    "No email"}
                                            </p>

                                        </div>

                                    </div>

                                </td>

                                {/* BUSINESS TYPE */}

                                <td>
                                    {business.businessType || "—"}
                                </td>

                                {/* CITY */}

                                <td>
                                    {business.city || "—"}
                                </td>

                                {/* APPROVAL STATUS */}

                                <td>

                                    <span
                                        className={`business-approval-badge business-approval-${approvalStatus}`}
                                    >

                                        <span className="business-status-dot" />

                                        {approvalStatus}

                                    </span>

                                </td>

                                {/* ACTIVE STATUS */}

                                <td>

                                    <span
                                        className={`business-active-badge ${
                                            business.isActive
                                                ? "business-active"
                                                : "business-inactive"
                                        }`}
                                    >

                                        <span className="business-status-dot" />

                                        {business.isActive
                                            ? "Active"
                                            : "Inactive"}

                                    </span>

                                </td>

                                {/* REGISTERED DATE */}

                                <td>
                                    {formatDate(business.createdAt)}
                                </td>

                                {/* ACTION BUTTONS */}

                                <td>

                                    <div className="business-table-actions">

                                        {/* VIEW */}

                                        <button
                                            type="button"
                                            className="business-action-btn business-action-view"
                                            title="View business"
                                            aria-label="View business"
                                            disabled={!onView}
                                            onClick={() =>
                                                onView?.(business)
                                            }
                                        >
                                            <Eye size={16} />
                                        </button>

                                     

                                        {/* APPROVE */}

                                        {approvalStatus !== "approved" && (

                                            <button
                                                type="button"
                                                className="business-action-btn business-action-approve"
                                                title="Approve business"
                                                aria-label="Approve business"
                                                disabled={!onApprove}
                                                onClick={() =>
                                                    onApprove?.(business)
                                                }
                                            >
                                                <Check size={17} />
                                            </button>

                                        )}

                                        {/* REJECT */}

                                        {approvalStatus !== "rejected" && (

                                            <button
                                                type="button"
                                                className="business-action-btn business-action-reject"
                                                title="Reject business"
                                                aria-label="Reject business"
                                                disabled={!onReject}
                                                onClick={() =>
                                                    onReject?.(business)
                                                }
                                            >
                                                <X size={17} />
                                            </button>

                                        )}

                                        {/* ACTIVATE / DEACTIVATE */}

                                        <button
                                            type="button"
                                            className={`business-action-btn ${
                                                business.isActive
                                                    ? "business-action-deactivate"
                                                    : "business-action-activate"
                                            }`}
                                            title={
                                                business.isActive
                                                    ? "Deactivate business"
                                                    : "Activate business"
                                            }
                                            aria-label={
                                                business.isActive
                                                    ? "Deactivate business"
                                                    : "Activate business"
                                            }
                                            disabled={
                                                !onToggleStatus ||
                                                approvalStatus !== "approved"
                                            }
                                            onClick={() =>
                                                onToggleStatus?.(business)
                                            }
                                        >
                                            <Power size={16} />
                                        </button>

                                        {/* DELETE */}

                                        <button
                                            type="button"
                                            className="business-action-btn business-action-delete"
                                            title="Delete business"
                                            aria-label="Delete business"
                                            disabled={!onDelete}
                                            onClick={() =>
                                                onDelete?.(business)
                                            }
                                        >
                                            <Trash2 size={15} />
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

export default BusinessTable;