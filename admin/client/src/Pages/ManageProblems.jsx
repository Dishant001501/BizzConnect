
import { useEffect, useRef, useState } from "react";

import {
    Lightbulb,
    CheckCircle2,
    Clock3,
    XCircle,
    Search,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    LoaderCircle,
    X,
} from "lucide-react";

import ProblemTable from "../Components/ProblemTable";
import ProblemActionModal from "../Components/ProblemActionModal";

import useAutoRefresh from "../Hooks/useAutoRefresh";

import {
    getProblems,
    getProblemById,
    approveProblem,
    rejectProblem,
    updateProblemStatus,
    deleteProblem,
} from "../Services/problemService";

import "../Styles/ManageProblems.css";

// ========================================
// CONFIGURATION
// ========================================

const PROBLEMS_PER_PAGE = 10;
const AUTO_REFRESH_INTERVAL = 5000;

const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "pending", label: "Pending Approval" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];

// ========================================
// ERROR MESSAGE HELPER
// ========================================

const getErrorMessage = (error, fallback) => {
    return (
        error.response?.data?.message ||
        error.message ||
        fallback
    );
};

// ========================================
// STATISTICS COMPONENT
// ========================================

function ProblemStats({ stats }) {

    const cards = [
        {
            label: "Total Problems",
            value: stats?.totalProblems,
            icon: Lightbulb,
            theme: "total",
        },
        {
            label: "Active Problems",
            value: stats?.activeProblems,
            icon: CheckCircle2,
            theme: "active",
        },
        {
            label: "Pending Approval",
            value: stats?.pendingProblems,
            icon: Clock3,
            theme: "pending",
        },
        {
            label: "Rejected Problems",
            value: stats?.rejectedProblems,
            icon: XCircle,
            theme: "rejected",
        },
    ];

    return (
        <div className="mp-stats-grid">

            {cards.map((card) => {

                const Icon = card.icon;

                return (
                    <div
                        key={card.label}
                        className="mp-stat-card"
                    >

                        <div
                            className={`mp-stat-icon mp-icon-${card.theme}`}
                        >
                            <Icon
                                size={23}
                                strokeWidth={1.8}
                            />
                        </div>

                        <div className="mp-stat-content">

                            <p>{card.label}</p>

                            <h2>
                                {card.value ?? "—"}
                            </h2>

                            <span>Database records</span>

                        </div>

                    </div>
                );
            })}

        </div>
    );
}

// ========================================
// SEARCH AND FILTER COMPONENT
// ========================================

function ProblemFilters({
    search,
    status,
    onSearchChange,
    onStatusChange,
    disabled,
}) {
    return (
        <div className="mp-filters">

            <div className="mp-search">

                <Search size={19} />

                <input
                    type="text"
                    placeholder="Search title, category or region..."
                    value={search}
                    maxLength={100}
                    disabled={disabled}
                    aria-label="Search problems"
                    onChange={(event) =>
                        onSearchChange(event.target.value)
                    }
                />

                {search && (
                    <button
                        type="button"
                        className="mp-search-clear"
                        disabled={disabled}
                        onClick={() => onSearchChange("")}
                        aria-label="Clear search"
                    >
                        <X size={17} />
                    </button>
                )}

            </div>

            <select
                className="mp-status-filter"
                value={status}
                disabled={disabled}
                aria-label="Filter problems by status"
                onChange={(event) =>
                    onStatusChange(event.target.value)
                }
            >

                {statusOptions.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}

            </select>

        </div>
    );
}

// ========================================
// PAGINATION COMPONENT
// ========================================

function ProblemPagination({
    pagination,
    onPageChange,
    disabled,
}) {

    if (
        !pagination ||
        pagination.totalProblems === 0
    ) {
        return null;
    }

    const {
        currentPage,
        totalPages,
        totalProblems,
        limit,
    } = pagination;

    const start =
        (currentPage - 1) * limit + 1;

    const end = Math.min(
        currentPage * limit,
        totalProblems
    );

    const firstPage = Math.max(
        1,
        Math.min(
            currentPage - 2,
            totalPages - 4
        )
    );

    const lastPage = Math.min(
        totalPages,
        firstPage + 4
    );

    const pages = Array.from(
        {
            length: Math.max(
                0,
                lastPage - firstPage + 1
            ),
        },
        (_, index) => firstPage + index
    );

    return (
        <div className="mp-pagination">

            <p>
                Showing <strong>{start}–{end}</strong> of{" "}
                <strong>{totalProblems}</strong> problems
            </p>

            <div className="mp-pagination-buttons">

                <button
                    type="button"
                    disabled={
                        disabled ||
                        currentPage <= 1
                    }
                    onClick={() =>
                        onPageChange(currentPage - 1)
                    }
                    aria-label="Previous page"
                >
                    <ChevronLeft size={17} />
                    Previous
                </button>

                {pages.map((page) => (
                    <button
                        type="button"
                        key={page}
                        disabled={disabled}
                        className={
                            currentPage === page
                                ? "mp-page-active"
                                : ""
                        }
                        aria-current={
                            currentPage === page
                                ? "page"
                                : undefined
                        }
                        onClick={() =>
                            onPageChange(page)
                        }
                    >
                        {page}
                    </button>
                ))}

                <button
                    type="button"
                    disabled={
                        disabled ||
                        currentPage >= totalPages
                    }
                    onClick={() =>
                        onPageChange(currentPage + 1)
                    }
                    aria-label="Next page"
                >
                    Next
                    <ChevronRight size={17} />
                </button>

            </div>

        </div>
    );
}

// ========================================
// MAIN MANAGE PROBLEMS PAGE
// ========================================

function ManageProblems() {

    // DATABASE STATES

    const [problems, setProblems] = useState([]);
    const [stats, setStats] = useState(null);
    const [pagination, setPagination] = useState(null);

    // SEARCH AND FILTER STATES

    const [search, setSearch] = useState("");

    const [debouncedSearch, setDebouncedSearch] =
        useState("");

    const [status, setStatus] = useState("all");
    const [page, setPage] = useState(1);

    // REQUEST STATES

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [refreshError, setRefreshError] =
        useState("");

    const [refreshKey, setRefreshKey] = useState(0);

    const [lastUpdated, setLastUpdated] =
        useState(null);

    // ACTION STATES

    const [modal, setModal] = useState(null);
    const [modalError, setModalError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [openingDetails, setOpeningDetails] =
        useState(false);

    const [successMessage, setSuccessMessage] =
        useState("");

    const [actionError, setActionError] =
        useState("");

    // REQUEST REFERENCES

    const mountedRef = useRef(false);
    const actionLock = useRef(false);
    const detailsLock = useRef(false);
    const refreshRef = useRef(null);
    const cancelRequestRef = useRef(null);

    const actionsDisabled =
        submitting ||
        openingDetails ||
        Boolean(modal);

    const searchPending =
        search.trim() !== debouncedSearch;

    // ========================================
    // COMPONENT LIFECYCLE
    // ========================================

    useEffect(() => {

        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };

    }, []);

    // ========================================
    // SEARCH DEBOUNCE
    // ========================================

    useEffect(() => {

        const timeout = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 350);

        return () => clearTimeout(timeout);

    }, [search]);

    // ========================================
    // FETCH PROBLEMS AND STATISTICS
    // ========================================

    useEffect(() => {

        let active = true;
        let running = false;
        let controller = null;

        const fetchProblems = async (
            silent = false
        ) => {

            if (!active || running) return;

            if (
                silent &&
                (
                    actionLock.current ||
                    detailsLock.current
                )
            ) {
                return;
            }

            running = true;

            controller = new AbortController();

            const signal = controller.signal;

            if (!silent) {
                setLoading(true);
                setError("");
                setRefreshError("");
            }

            try {

                const data = await getProblems(
                    {
                        search: debouncedSearch,
                        status,
                        page,
                        limit: PROBLEMS_PER_PAGE,
                    },
                    signal
                );

                if (!active || signal.aborted) {
                    return;
                }

                if (!data.success) {
                    throw new Error(
                        data.message ||
                        "Unable to fetch problems"
                    );
                }

                setStats(data.stats);

                const lastPage = Math.max(
                    1,
                    data.pagination.totalPages
                );

                // Handle deletion of last page record

                if (page > lastPage) {
                    setLoading(true);
                    setPage(lastPage);
                    return;
                }

                setProblems(data.problems);
                setPagination(data.pagination);
                setLastUpdated(new Date());

                setError("");
                setRefreshError("");

            } catch (error) {

                if (!active || signal.aborted) {
                    return;
                }

                const message = getErrorMessage(
                    error,
                    "Unable to load problems"
                );

                if (silent) {
                    setRefreshError(message);
                } else {
                    setError(message);
                }

            } finally {

                running = false;

                if (
                    active &&
                    !signal.aborted &&
                    !silent
                ) {
                    setLoading(false);
                }
            }
        };

        refreshRef.current = () =>
            fetchProblems(true);

        cancelRequestRef.current = () =>
            controller?.abort();

        fetchProblems();

        return () => {
            active = false;

            controller?.abort();

            refreshRef.current = null;
            cancelRequestRef.current = null;
        };

    }, [
        debouncedSearch,
        status,
        page,
        refreshKey,
    ]);

    // ========================================
    // AUTOMATIC REFRESH
    // ========================================

    useAutoRefresh(
        async () => {
            await refreshRef.current?.();
        },
        AUTO_REFRESH_INTERVAL,
        !loading &&
            !actionsDisabled &&
            !searchPending
    );

    // ========================================
    // RETRY REQUEST
    // ========================================

    const handleRefresh = () => {

        if (actionsDisabled) return;

        setRefreshKey(
            (previous) => previous + 1
        );
    };

    // ========================================
    // SEARCH AND STATUS HANDLERS
    // ========================================

    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    };

    const handleStatusChange = (value) => {
        setStatus(value);
        setPage(1);
    };

    const handlePageChange = (nextPage) => {

        if (
            loading ||
            actionsDisabled ||
            searchPending ||
            nextPage === page
        ) {
            return;
        }

        setPage(nextPage);
    };

    // ========================================
    // SUCCESS MESSAGE AUTO DISMISS
    // ========================================

    useEffect(() => {

        if (!successMessage) return;

        const timeout = setTimeout(() => {
            setSuccessMessage("");
        }, 5000);

        return () => clearTimeout(timeout);

    }, [successMessage]);

    // ========================================
    // VIEW PROBLEM DETAILS
    // ========================================

    const handleView = async (problem) => {

        if (
            actionsDisabled ||
            detailsLock.current ||
            actionLock.current
        ) {
            return;
        }

        detailsLock.current = true;

        setOpeningDetails(true);
        setActionError("");
        setModalError("");

        try {

            const data = await getProblemById(
                problem._id
            );

            if (!mountedRef.current) return;

            if (!data.success || !data.problem) {
                throw new Error(
                    data.message ||
                    "Unable to load problem details"
                );
            }

            setModal({
                type: "view",
                problem: data.problem,
            });

        } catch (error) {

            if (!mountedRef.current) return;

            setActionError(
                getErrorMessage(
                    error,
                    "Unable to load problem details"
                )
            );

        } finally {

            detailsLock.current = false;

            if (mountedRef.current) {
                setOpeningDetails(false);
            }
        }
    };

    // ========================================
    // OPEN ACTION MODAL
    // ========================================

    const openActionModal = (
        type,
        problem
    ) => {

        if (
            actionsDisabled ||
            actionLock.current ||
            detailsLock.current
        ) {
            return;
        }

        setModalError("");
        setActionError("");

        setModal({
            type,
            problem,
        });
    };

    // ========================================
    // CLOSE ACTION MODAL
    // ========================================

    const handleCloseModal = () => {

        if (actionLock.current || submitting) {
            return;
        }

        setModal(null);
        setModalError("");
    };

    // ========================================
    // CONFIRM ADMIN ACTION
    // ========================================

    const handleConfirmAction = async (
        payload = {}
    ) => {

        if (
            !modal ||
            actionLock.current ||
            submitting
        ) {
            return;
        }

        const { type, problem } = modal;

        if (type === "view") return;

        actionLock.current = true;

        setSubmitting(true);
        setModalError("");
        setSuccessMessage("");

        try {

            let response;

            switch (type) {

                case "approve":

                    response = await approveProblem(
                        problem._id
                    );

                    break;

                case "reject":

                    response = await rejectProblem(
                        problem._id,
                        payload
                    );

                    break;

                case "activate":

                    response = await updateProblemStatus(
                        problem._id,
                        true
                    );

                    break;

                case "deactivate":

                    response = await updateProblemStatus(
                        problem._id,
                        false
                    );

                    break;

                case "delete":

                    response = await deleteProblem(
                        problem._id
                    );

                    break;

                default:

                    throw new Error(
                        "Invalid problem action"
                    );
            }

            if (!mountedRef.current) return;

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Unable to complete action"
                );
            }

            // Prevent outdated API requests

            cancelRequestRef.current?.();

            setModal(null);
            setModalError("");

            setSuccessMessage(
                response.message ||
                "Problem updated successfully"
            );

            // Immediately synchronize records

            setRefreshKey(
                (previous) => previous + 1
            );

        } catch (error) {

            if (!mountedRef.current) return;

            setModalError(
                getErrorMessage(
                    error,
                    "Unable to complete action"
                )
            );

        } finally {

            actionLock.current = false;

            if (mountedRef.current) {
                setSubmitting(false);
            }
        }
    };

    // ========================================
    // MAIN PAGE UI
    // ========================================

    return (
        <section className="manage-problems-page">

            {/* PAGE HEADER */}

            <div className="mp-page-header">

                <div className="mp-heading">

                    <div className="mp-eyebrow">
                        <span />
                        PROBLEM MANAGEMENT
                    </div>

                    <h1>Manage Problems</h1>

                    <p>
                        Review, approve and manage submitted
                        problems across BizzConnect.
                    </p>

                </div>

            </div>

            {/* AUTO REFRESH INDICATOR */}

            <div className="mp-live-status">

                <span className="mp-live-dot" />

                Auto-refresh enabled

                <span className="mp-live-separator">
                    •
                </span>

                Every 5 seconds

                {lastUpdated && (
                    <span className="mp-last-updated">

                        Last updated:{" "}

                        {lastUpdated.toLocaleTimeString(
                            "en-IN"
                        )}

                    </span>
                )}

            </div>

            {/* DYNAMIC STATISTICS */}

            <ProblemStats stats={stats} />

            {/* SUCCESS MESSAGE */}

            {successMessage && (
                <div
                    className="mp-alert mp-alert-success"
                    role="status"
                >
                    <CheckCircle2 size={20} />

                    <p>{successMessage}</p>

                    <button
                        type="button"
                        onClick={() =>
                            setSuccessMessage("")
                        }
                        aria-label="Dismiss success message"
                    >
                        <X size={18} />
                    </button>

                </div>
            )}

            {/* ACTION ERROR */}

            {actionError && (
                <div
                    className="mp-alert mp-alert-error"
                    role="alert"
                >
                    <AlertCircle size={20} />

                    <p>{actionError}</p>

                    <button
                        type="button"
                        onClick={() =>
                            setActionError("")
                        }
                        aria-label="Dismiss error"
                    >
                        <X size={18} />
                    </button>

                </div>
            )}

            {/* BACKGROUND REFRESH ERROR */}

            {refreshError && (
                <div
                    className="mp-alert mp-alert-warning"
                    role="alert"
                >
                    <AlertCircle size={20} />

                    <p>
                        Auto-refresh failed. Showing
                        previously loaded data. Retrying
                        automatically.
                    </p>

                </div>
            )}

            {/* MAIN TABLE PANEL */}

            <div className="mp-table-panel">

                <div className="mp-table-header">

                    <div>

                        <h2>All Problems</h2>

                        <p>
                            Monitor and moderate problem
                            submissions.
                        </p>

                    </div>

                    <span className="mp-record-count">
                        {pagination?.totalProblems ?? "—"}
                        {" "}Records
                    </span>

                </div>

                {/* SEARCH AND FILTERS */}

                <ProblemFilters
                    search={search}
                    status={status}
                    onSearchChange={
                        handleSearchChange
                    }
                    onStatusChange={
                        handleStatusChange
                    }
                    disabled={actionsDisabled}
                />

                {/* LOADING STATE */}

                {(loading || searchPending) && (
                    <div
                        className="mp-state-container"
                        role="status"
                    >
                        <LoaderCircle
                            size={34}
                            className="mp-spinner"
                        />

                        <h3>Loading problems...</h3>

                        <p>
                            Fetching actual database records.
                        </p>

                    </div>
                )}

                {/* ERROR STATE */}

                {!loading &&
                    !searchPending &&
                    error && (

                        <div
                            className="mp-state-container mp-state-error"
                            role="alert"
                        >

                            <AlertCircle size={35} />

                            <h3>Unable to load problems</h3>

                            <p>{error}</p>

                            <button
                                type="button"
                                className="mp-retry-btn"
                                onClick={handleRefresh}
                            >
                                Try Again
                            </button>

                        </div>
                    )}

                {/* EMPTY STATE */}

                {!loading &&
                    !searchPending &&
                    !error &&
                    problems.length === 0 && (

                        <div className="mp-state-container">

                            <div className="mp-empty-icon">

                                <Lightbulb
                                    size={34}
                                    strokeWidth={1.5}
                                />

                            </div>

                            <h3>No problems found</h3>

                            <p>
                                {search || status !== "all"
                                    ? "Try changing your search or filters."
                                    : "Submitted problems will appear here automatically."}
                            </p>

                            {(search || status !== "all") && (
                                <button
                                    type="button"
                                    className="mp-retry-btn"
                                    onClick={() => {
                                        setSearch("");
                                        setDebouncedSearch("");
                                        setStatus("all");
                                        setPage(1);
                                    }}
                                >
                                    Clear Filters
                                </button>
                            )}

                        </div>
                    )}

                {/* PROBLEM TABLE */}

                {!loading &&
                    !searchPending &&
                    !error &&
                    problems.length > 0 && (

                        <>

                            <ProblemTable
                                problems={problems}
                                disabled={actionsDisabled}
                                onView={handleView}
                                onApprove={(problem) =>
                                    openActionModal(
                                        "approve",
                                        problem
                                    )
                                }
                                onReject={(problem) =>
                                    openActionModal(
                                        "reject",
                                        problem
                                    )
                                }
                                onToggleStatus={(problem) =>
                                    openActionModal(
                                        problem.isActive
                                            ? "deactivate"
                                            : "activate",
                                        problem
                                    )
                                }
                                onDelete={(problem) =>
                                    openActionModal(
                                        "delete",
                                        problem
                                    )
                                }
                            />

                            <ProblemPagination
                                pagination={pagination}
                                onPageChange={
                                    handlePageChange
                                }
                                disabled={
                                    actionsDisabled ||
                                    loading ||
                                    searchPending
                                }
                            />

                        </>
                    )}

            </div>

            {/* OPENING DETAILS INDICATOR */}

            {openingDetails && (
                <div
                    className="mp-details-loading"
                    role="status"
                >
                    <LoaderCircle
                        size={20}
                        className="mp-spinner"
                    />

                    Loading problem details...

                </div>
            )}

            {/* ADMIN ACTION MODAL */}

            {modal && (
                <ProblemActionModal
                    key={`${modal.type}-${modal.problem._id}`}
                    type={modal.type}
                    problem={modal.problem}
                    submitting={submitting}
                    error={modalError}
                    onClose={handleCloseModal}
                    onConfirm={handleConfirmAction}
                />
            )}

        </section>
    );
}

export default ManageProblems;
