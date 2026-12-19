import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import "../Styles/StatCard.css";

function StatCard({
    title,
    value,
    icon: Icon,
    description,
    path,
    variant = "default",
}) {
    return (
        <article className={`admin-stat-card stat-${variant}`}>

            <div className="admin-stat-top">

                <span className="admin-stat-label">
                    {title}
                </span>

                <div className="admin-stat-icon">
                    <Icon size={22} strokeWidth={1.8} />
                </div>

            </div>

            <div className="admin-stat-value">
                {value ?? "—"}
            </div>

            <div className="admin-stat-bottom">

                <p>{description}</p>

                {path && (
                    <Link
                        to={path}
                        className="admin-stat-link"
                        aria-label={`Manage ${title}`}
                    >
                        <ArrowUpRight size={19} />
                    </Link>
                )}

            </div>

        </article>
    );
}

export default StatCard;