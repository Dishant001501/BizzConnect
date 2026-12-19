
import { useEffect, useState, useRef } from "react";

import {
    Building2,
    Lightbulb,
    Newspaper,
    Clock3,
    CalendarDays,
    ArrowUpRight,
    ShieldCheck,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

import { Link } from "react-router-dom";

import useAutoRefresh from "../Hooks/useAutoRefresh.js";
import { useAdminAuth } from "../Context/AdminAuthContext";
import { getDashboardStats } from "../Services/adminService";

import StatCard from "../Components/StatCard";
import DashboardChart from "../Components/DashboardChart";
import PendingApprovals from "../Components/PendingApprovals";

import "../Styles/Dashboard.css";

// ========================================
// CONFIGURATION
// ========================================

const AUTO_REFRESH_INTERVAL = 5000;

// ========================================
// MAIN DASHBOARD COMPONENT
// ========================================

function Dashboard() {
    const { admin } = useAdminAuth();

    const [stats, setStats] = useState(null);
    const [approvals, setApprovals] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const refreshDashboardRef = useRef(null);

    // ========================================
    // FETCH DASHBOARD DATA
    // ========================================

    useEffect(() => {
        const controller = new AbortController();

        let requestRunning = false;

        const fetchDashboard = async (silent = false) => {
            if (
                controller.signal.aborted ||
                requestRunning
            ) {
                return;
            }

            requestRunning = true;

            if (!silent) {
                setLoading(true);
                setError("");
            }

            try {
                const response = await getDashboardStats(
                    controller.signal
                );

                if (controller.signal.aborted) return;

                if (!response?.success || !response.stats) {
                    throw new Error(
                        response?.message ||
                        "Unable to fetch dashboard data."
                    );
                }

                setStats(response.stats);
                setApprovals(response.approvals || []);
                setError("");

            } catch (err) {
                if (controller.signal.aborted) return;

                const errorMessage =
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to connect to the Admin server.";

                if (!silent) {
                    setError(errorMessage);
                } else {
                    console.error(
                        "Dashboard auto refresh failed:",
                        errorMessage
                    );

                    setError(
                        "Unable to refresh dashboard statistics."
                    );
                }

            } finally {
                requestRunning = false;

                if (
                    !controller.signal.aborted &&
                    !silent
                ) {
                    setLoading(false);
                }
            }
        };

        refreshDashboardRef.current = () =>
            fetchDashboard(true);

        fetchDashboard();

        return () => {
            controller.abort();
            refreshDashboardRef.current = null;
        };

    }, [refreshKey]);

    // ========================================
    // AUTOMATIC DASHBOARD SYNCHRONIZATION
    // ========================================

    useAutoRefresh(
        async () => {
            await refreshDashboardRef.current?.();
        },
        AUTO_REFRESH_INTERVAL,
        !loading && Boolean(admin)
    );

    // ========================================
    // RETRY DASHBOARD REQUEST
    // ========================================

    const refreshDashboard = () => {
        setRefreshKey(
            (previous) => previous + 1
        );
    };

    // ========================================
    // CURRENT DATE
    // ========================================

    const currentDate = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        }
    );

    // ========================================
    // STATISTICS CARDS
    // ========================================

    const statCards = [
        {
            title: "Active Businesses",
            value: stats?.activeBusinesses,
            icon: Building2,
            description: "Active business listings",
            path: "/businesses",
            variant: "dark",
        },
        {
            title: "Active Problems",
            value: stats?.activeProblems,
            icon: Lightbulb,
            description: "Active community problems",
            path: "/problems",
        },
        {
            title: "Published Blogs",
            value: stats?.publishedBlogs,
            icon: Newspaper,
            description: "Live articles on PR Hub",
            path: "/blogs",
        },
        {
            title: "Pending Approvals",
            value: stats?.pendingApprovals,
            icon: Clock3,
            description: "Content awaiting your review",
            variant: "pending",
        },
    ];

    // ========================================
    // QUICK ACTIONS
    // ========================================

    const quickActions = [
        {
            title: "Manage Businesses",
            description:
                "Review and manage business listings.",
            path: "/businesses",
            icon: Building2,
        },
        {
            title: "Manage Problems",
            description:
                "Moderate community submissions.",
            path: "/problems",
            icon: Lightbulb,
        },
        {
            title: "Manage Blogs",
            description:
                "Create and publish startup stories.",
            path: "/blogs",
            icon: Newspaper,
        },
    ];

    // ========================================
    // DASHBOARD UI
    // ========================================

    return (
        <div className="admin-dashboard">

            {/* DASHBOARD HEADING */}

            <section className="dashboard-heading">

                <div className="dashboard-heading-content">

                    <div className="dashboard-eyebrow">
                        <span />
                        ADMIN WORKSPACE
                    </div>

                    <h1>Dashboard overview.</h1>

                    <p>
                        Welcome back, {admin?.name || "Admin"}.
                        Here's what's happening across your platform.
                    </p>

                </div>

                <div className="dashboard-heading-actions">

                    <div className="dashboard-date">

                        <CalendarDays size={17} />

                        <span>{currentDate}</span>

                    </div>

                </div>

            </section>

            {/* ERROR MESSAGE */}

            {error && (
                <div
                    className="dashboard-error-message"
                    role="alert"
                >
                    <AlertCircle size={20} />

                    <div>
                        <strong>{error}</strong>

                        {stats && (
                            <p>
                                Showing last successfully loaded data.
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={refreshDashboard}
                        disabled={loading}
                    >
                        Try Again
                    </button>

                </div>
            )}

            {/* LOADING STATUS */}

            {loading && (
                <div
                    className="dashboard-loading-message"
                    role="status"
                >
                    <RefreshCw
                        size={16}
                        className="dashboard-refresh-spinning"
                    />

                    Loading dashboard statistics...

                </div>
            )}

            {/* STATISTICS CARDS */}

            <section
                className="dashboard-stat-grid"
                aria-label="Platform statistics"
                aria-busy={loading}
            >
                {statCards.map((item) => (
                    <StatCard
                        key={item.title}
                        {...item}
                    />
                ))}
            </section>

            {/* CHART AND APPROVALS */}

            <div className="dashboard-overview-grid">

                <DashboardChart stats={stats} />

                <PendingApprovals
                    approvals={approvals}
                    total={stats?.pendingApprovals}
                />

            </div>

            {/* QUICK ACTIONS */}

            <section className="dashboard-quick-actions">

                <div className="dashboard-section-heading">

                    <h2>Quick Actions</h2>

                    <p>
                        Access your content management tools.
                    </p>

                </div>

                <div className="dashboard-action-grid">

                    {quickActions.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className="dashboard-action-card"
                            >
                                <div className="dashboard-action-icon">
                                    <Icon size={23} />
                                </div>

                                <div className="dashboard-action-info">
                                    <h3>{item.title}</h3>
                                    <p>{item.description}</p>
                                </div>

                                <ArrowUpRight
                                    size={20}
                                    className="dashboard-action-arrow"
                                />

                            </Link>
                        );
                    })}

                </div>

            </section>

            {/* DASHBOARD FOOTER */}

            <div className="dashboard-bottom">

                <div>
                    <ShieldCheck size={16} />
                    Bizzconnect Administration Portal
                </div>

                <span>
                    &copy; {new Date().getFullYear()} BizzConnect
                </span>

            </div>

        </div>
    );
}

export default Dashboard;
