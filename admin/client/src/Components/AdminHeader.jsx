import { useLocation } from "react-router-dom";

import {
    Menu,
    ChevronRight,
    ShieldCheck,
} from "lucide-react";

import { useAdminAuth } from "../Context/AdminAuthContext";

import "../Styles/AdminHeader.css";

// PAGE TITLES

const pageTitles = {
    "/dashboard": "Dashboard",
    "/businesses": "Manage Businesses",
    "/problems": "Manage Problems",
    "/blogs": "Manage Blogs",
    "/users": "Manage Users",
    "/enquiries": "Manage Enquiries",
    "/settings": "Settings",
};

function AdminHeader({ onMenuClick }) {

    const { admin } = useAdminAuth();

    const location = useLocation();

    const pageTitle =
        pageTitles[location.pathname] || "Admin Workspace";

    return (
        <header className="admin-header">

            {/* LEFT SECTION */}

            <div className="admin-header-left">

                <button
                    type="button"
                    className="admin-header-menu"
                    onClick={onMenuClick}
                    aria-label="Open sidebar"
                >
                    <Menu size={23} />
                </button>

                <div className="admin-header-breadcrumb">

                    <span>Workspace</span>

                    <ChevronRight size={15} />

                    <h2>{pageTitle}</h2>

                </div>

            </div>

            {/* RIGHT SECTION */}

            <div className="admin-header-right">

                <div className="admin-header-status">

                    <ShieldCheck size={16} />

                    <span>Administrator</span>

                </div>

                <div className="admin-header-divider" />

                <div className="admin-header-profile">

                    <div className="admin-header-avatar">

                        {admin?.name?.charAt(0)?.toUpperCase() || "A"}

                    </div>

                    <div className="admin-header-profile-info">

                        <h4>
                            {admin?.name || "Administrator"}
                        </h4>

                        <p>{admin?.email}</p>

                    </div>

                </div>

            </div>

        </header>
    );
}

export default AdminHeader;