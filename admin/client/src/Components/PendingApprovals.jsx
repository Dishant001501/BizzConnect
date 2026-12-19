import { Link } from "react-router-dom";

import {
    Clock3,
    Building2,
    Lightbulb,
    ArrowUpRight,
    CheckCircle2,
} from "lucide-react";

function PendingApprovals({
    approvals = null,
    total = null,
}) {

    return (
        <section className="dashboard-approvals-panel">

            {/* SECTION HEADER */}

            <div className="dashboard-panel-header">

                <div>

                    <h2>Pending Approvals</h2>

                    <p>Content awaiting your review.</p>

                </div>

                <div className="dashboard-panel-icon approval-icon">

                    <Clock3 size={21} />

                </div>

            </div>

            {/* APPROVAL COUNT */}

            <div className="dashboard-approval-summary">

                <div>

                    <span>AWAITING REVIEW</span>

                   <h3>{total ?? "—"}</h3>

                </div>

                <Clock3 size={32} strokeWidth={1.5} />

            </div>

            {/* APPROVAL LIST */}

            <div className="dashboard-approval-list">

                {approvals === null ? (

                    <div className="dashboard-approval-empty">

                        <Clock3 size={30} strokeWidth={1.5} />

                        <h4>Approval data unavailable</h4>

                        <p>
                            Pending submissions will appear here
                            after database integration.
                        </p>

                    </div>

                ) : approvals.length === 0 ? (

                    <div className="dashboard-approval-empty">

                        <CheckCircle2
                            size={30}
                            strokeWidth={1.5}
                        />

                        <h4>You're all caught up!</h4>

                        <p>No pending approvals at the moment.</p>

                    </div>

                ) : (

                    approvals.slice(0, 5).map((item) => {

                        const isBusiness =
                            item.type === "business";

                        const Icon = isBusiness
                            ? Building2
                            : Lightbulb;

                        return (

                            <div
                                className="dashboard-approval-item"
                                key={`${item.type}-${item.id}`}
                            >

                                <div className="dashboard-approval-item-icon">

                                    <Icon size={19} />

                                </div>

                                <div className="dashboard-approval-info">

                                    <h4>{item.title}</h4>

                                    <p>
                                        {isBusiness
                                            ? "Business submission"
                                            : "Problem submission"}
                                    </p>

                                </div>

                                <Link
                                    to={
                                        isBusiness
                                            ? "/businesses"
                                            : "/problems"
                                    }
                                    className="dashboard-review-link"
                                    aria-label={`Review ${item.title}`}
                                >

                                    Review

                                    <ArrowUpRight size={15} />

                                </Link>

                            </div>

                        );

                    })

                )}

            </div>

            {/* MANAGEMENT LINKS */}

            <div className="dashboard-approval-footer">

                <Link to="/businesses">

                    Businesses <ArrowUpRight size={15} />

                </Link>

                <Link to="/problems">

                    Problems <ArrowUpRight size={15} />

                </Link>

            </div>

        </section>
    );
}

export default PendingApprovals;