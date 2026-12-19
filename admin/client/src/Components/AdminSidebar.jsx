import { NavLink } from "react-router-dom";

import {
    LayoutDashboard,
    Building2,
    Lightbulb,
    Newspaper,
    Users,
    Mail,
    Settings,
    LogOut,
    ArrowUpRight,
    ShieldCheck,
    X,
} from "lucide-react";

import { useAdminAuth } from "../Context/AdminAuthContext";

import "../Styles/AdminSidebar.css";

// ========================================
// SIDEBAR NAVIGATION
// ========================================

const navigationItems = [
    {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "Businesses",
        path: "/businesses",
        icon: Building2,
    },
    {
        name: "Problems",
        path: "/problems",
        icon: Lightbulb,
    },
    {
        name: "Blogs / PR Hub",
        path: "/blogs",
        icon: Newspaper,
    },
    {
        name: "Users",
        path: "/users",
        icon: Users,
    },
    {
        name: "Enquiries",
        path: "/enquiries",
        icon: Mail,
    },
];

function AdminSidebar({ isOpen = false, onClose }) {

    const { admin, logout } = useAdminAuth();

    return (
        <aside
            className={`admin-sidebar ${
                isOpen ? "admin-sidebar-open" : ""
            }`}
        >

            {/* ========================================
                SIDEBAR BRAND
            ======================================== */}

            <div className="admin-sidebar-brand">

                <div>

                    <NavLink
                        to="/dashboard"
                        className="admin-sidebar-logo"
                        onClick={onClose}
                    >
                        Bizz<span>Connect.</span>
                    </NavLink>

                    <div className="admin-sidebar-brand-label">

                        <span />

                        ADMIN WORKSPACE

                    </div>

                </div>

                <button
                    type="button"
                    className="admin-sidebar-close"
                    onClick={onClose}
                    aria-label="Close sidebar"
                >
                    <X size={22} />
                </button>

            </div>

            {/* ========================================
                MAIN NAVIGATION
            ======================================== */}

            <nav
                className="admin-sidebar-navigation"
                aria-label="Admin navigation"
            >

                <p className="admin-sidebar-heading">
                    WORKSPACE
                </p>

                <div className="admin-sidebar-links">

                    {navigationItems.map((item) => {

                        const Icon = item.icon;

                        return (

                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    `admin-sidebar-link ${
                                        isActive
                                            ? "admin-sidebar-link-active"
                                            : ""
                                    }`
                                }
                            >

                                <Icon
                                    size={19}
                                    strokeWidth={1.8}
                                />

                                <span>{item.name}</span>

                            </NavLink>

                        );

                    })}

                </div>

                {/* ========================================
                    SYSTEM NAVIGATION
                ======================================== */}

                <p className="admin-sidebar-heading admin-system-heading">
                    SYSTEM
                </p>

                <div className="admin-sidebar-links">

                    <NavLink
                        to="/settings"
                        onClick={onClose}
                        className={({ isActive }) =>
                            `admin-sidebar-link ${
                                isActive
                                    ? "admin-sidebar-link-active"
                                    : ""
                            }`
                        }
                    >

                        <Settings
                            size={19}
                            strokeWidth={1.8}
                        />

                        <span>Settings</span>

                    </NavLink>

                    <a
                        href="https://bizzconnect-seven.vercel.app"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-sidebar-link"
                    >

                        <ArrowUpRight
                            size={19}
                            strokeWidth={1.8}
                        />

                        <span>View Website</span>

                    </a>

                </div>

            </nav>

            {/* ========================================
                SIDEBAR BOTTOM
            ======================================== */}

            <div className="admin-sidebar-bottom">

                <div className="admin-sidebar-account">

                    <div className="admin-sidebar-avatar">

                        {admin?.name?.charAt(0)?.toUpperCase() || "A"}

                    </div>

                    <div className="admin-sidebar-account-info">

                        <h4>
                            {admin?.name || "Administrator"}
                        </h4>

                        <p>

                            <ShieldCheck size={12} />

                            Administrator

                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    className="admin-sidebar-logout"
                    onClick={logout}
                >

                    <LogOut
                        size={19}
                        strokeWidth={1.8}
                    />

                    <span>Logout</span>

                </button>

            </div>

        </aside>
    );
}

export default AdminSidebar;