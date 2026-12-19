
import { useEffect, useState, useRef } from "react";

import {
    Building2,
    AlertCircle,
    LoaderCircle,
    Database,
    CheckCircle2,
    X,
} from "lucide-react";

import useAutoRefresh from "../Hooks/useAutoRefresh.js";

import BusinessSearch from "../Components/BusinessSearch";
import BusinessTable from "../Components/BusinessTable";
import BusinessPagination from "../Components/BusinessPagination";
import BusinessActionModal from "../Components/BusinessActionModal";

import {
    getBusinesses,
    getBusinessById,
    updateBusiness,
    approveBusiness,
    rejectBusiness,
    updateBusinessStatus,
    deleteBusiness,
} from "../Services/businessService";

import "../Styles/ManageBusinesses.css";

// ========================================
// CONFIGURATION
// ========================================

const AUTO_REFRESH_INTERVAL = 5000;

const initialPagination = {
    currentPage: 1,
    limit: 10,
    totalBusinesses: 0,
    totalPages: 0,
};

// ========================================
// MAIN COMPONENT
// ========================================

function ManageBusinesses() {

    // BUSINESS STATES

    const [businesses, setBusinesses] = useState([]);

    const [pagination, setPagination] = useState(
        initialPagination
    );

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const refreshBusinessesRef = useRef(null);

    // MODAL STATES

    const [modal, setModal] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [openingDetails, setOpeningDetails] =
        useState(false);

    const [modalError, setModalError] = useState("");

    // NOTIFICATION STATE

    const [notification, setNotification] =
        useState(null);

    const hasSearch = Boolean(search.trim());

    const actionsDisabled =
        submitting ||
        openingDetails ||
        Boolean(modal);

    // ========================================
    // FETCH BUSINESSES
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        let requestRunning = false;

        setLoading(true);
        setError("");

        const fetchBusinesses = async (
            silent = false
        ) => {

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
                const response = await getBusinesses(
                    {
                        search: search.trim(),
                        page,
                        limit: 10,
                    },
                    controller.signal
                );

                if (controller.signal.aborted) return;

                if (!response.success) {
                    throw new Error(
                        response.message ||
                        "Failed to fetch businesses"
                    );
                }

                const nextPagination =
                    response.pagination ||
                    initialPagination;

                const lastPage = Math.max(
                    1,
                    nextPagination.totalPages
                );

                if (page > lastPage) {
                    setPage(lastPage);
                    return;
                }

                setBusinesses(
                    response.businesses || []
                );

                setPagination(nextPagination);
                setError("");

            } catch (error) {

                if (controller.signal.aborted) return;

                if (!silent) {
                    setError(
                        error.response?.data?.message ||
                        error.message ||
                        "Unable to load businesses"
                    );
                } else {
                    console.error(
                        "Business auto refresh failed:",
                        error.response?.data?.message ||
                        error.message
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

        refreshBusinessesRef.current = () =>
            fetchBusinesses(true);

        const timeout = setTimeout(
            () => fetchBusinesses(false),
            search.trim() ? 350 : 0
        );

        return () => {
            clearTimeout(timeout);
            controller.abort();
            refreshBusinessesRef.current = null;
        };

    }, [search, page, refreshKey]);

    // ========================================
    // AUTOMATIC BACKGROUND SYNCHRONIZATION
    // ========================================

    useAutoRefresh(
        async () => {
            await refreshBusinessesRef.current?.();
        },
        AUTO_REFRESH_INTERVAL,
        !loading && !actionsDisabled
    );

    // ========================================
    // SEARCH
    // ========================================

    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    };

    // ========================================
    // PAGINATION
    // ========================================

    const handlePageChange = (newPage) => {

        if (
            loading ||
            newPage < 1 ||
            newPage > pagination.totalPages ||
            newPage === page
        ) {
            return;
        }

        setPage(newPage);
    };

    // ========================================
    // REFRESH DATA AFTER ACTION OR RETRY
    // ========================================

    const handleRefresh = () => {
        setRefreshKey(
            (previous) => previous + 1
        );
    };

    // ========================================
    // SHOW NOTIFICATION
    // ========================================

    const showNotification = (
        message,
        type = "success"
    ) => {
        setNotification({
            message,
            type,
        });
    };

    // ========================================
    // AUTO DISMISS NOTIFICATION
    // ========================================

    useEffect(() => {
        if (!notification) return;

        const timeout = setTimeout(() => {
            setNotification(null);
        }, 5000);

        return () => clearTimeout(timeout);

    }, [notification]);

    // ========================================
    // OPEN ACTION MODAL
    // ========================================

    const openActionModal = async (
        type,
        business
    ) => {

        if (actionsDisabled) return;

        setModalError("");

        if (
            type === "view" ||
            type === "edit"
        ) {

            try {
                setOpeningDetails(true);

                const response =
                    await getBusinessById(
                        business._id
                    );

                if (
                    !response.success ||
                    !response.business
                ) {
                    throw new Error(
                        response.message ||
                        "Unable to fetch business details"
                    );
                }

                setModal({
                    type,
                    business: response.business,
                });

            } catch (error) {

                showNotification(
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to fetch business details",
                    "error"
                );

            } finally {
                setOpeningDetails(false);
            }

            return;
        }

        setModal({
            type,
            business,
        });
    };

    // ========================================
    // CLOSE MODAL
    // ========================================

    const closeModal = () => {
        if (submitting) return;

        setModal(null);
        setModalError("");
    };

    // ========================================
    // BUSINESS ACTION HANDLERS
    // ========================================

    const handleViewBusiness = (business) => {
        openActionModal(
            "view",
            business
        );
    };

    const handleApproveBusiness = (business) => {
        openActionModal(
            "approve",
            business
        );
    };

    const handleRejectBusiness = (business) => {
        openActionModal(
            "reject",
            business
        );
    };

    const handleToggleStatus = (business) => {
        openActionModal(
            business.isActive
                ? "deactivate"
                : "activate",
            business
        );
    };

    const handleDeleteBusiness = (business) => {
        openActionModal(
            "delete",
            business
        );
    };

    // ========================================
    // EXECUTE SELECTED BUSINESS ACTION
    // ========================================

    const handleConfirmAction = async (payload) => {

        if (!modal || submitting) return;

        setSubmitting(true);
        setModalError("");

        try {

            const businessId =
                modal.business._id;

            let response;

            switch (modal.type) {

                case "edit":

                    response = await updateBusiness(
                        businessId,
                        payload
                    );

                    break;

                case "approve":

                    response = await approveBusiness(
                        businessId
                    );

                    break;

                case "reject":

                    response = await rejectBusiness(
                        businessId,
                        payload
                    );

                    break;

                case "activate":

                    response = await updateBusinessStatus(
                        businessId,
                        true
                    );

                    break;

                case "deactivate":

                    response = await updateBusinessStatus(
                        businessId,
                        false
                    );

                    break;

                case "delete":

                    response = await deleteBusiness(
                        businessId
                    );

                    break;

                default:

                    throw new Error(
                        "Invalid business action"
                    );
            }

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Unable to complete action"
                );
            }

            setModal(null);

            showNotification(
                response.message ||
                "Business updated successfully"
            );

            // Immediately refresh after action

            handleRefresh();

        } catch (error) {

            setModalError(
                error.response?.data?.message ||
                error.message ||
                "Unable to complete business action"
            );

        } finally {
            setSubmitting(false);
        }
    };

    // ========================================
    // PAGE UI
    // ========================================

    return (
        <section className="manage-businesses-page">

            {/* PAGE HEADER */}

            <div className="business-management-header">

                <div>

                    <div className="business-page-eyebrow">
                        <Building2 size={15} />
                        BUSINESS MANAGEMENT
                    </div>

                    <h1>Manage Businesses</h1>

                    <p>
                        Review, approve and manage business
                        listings across BizzConnect.
                    </p>

                </div>

            </div>

            {/* SUCCESS / ERROR NOTIFICATION */}

            {notification && (
                <div
                    className={`business-action-notification ${
                        notification.type === "error"
                            ? "business-action-notification-error"
                            : ""
                    }`}
                    role={
                        notification.type === "error"
                            ? "alert"
                            : "status"
                    }
                >

                    {notification.type === "error" ? (
                        <AlertCircle size={21} />
                    ) : (
                        <CheckCircle2 size={21} />
                    )}

                    <span>
                        {notification.message}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setNotification(null)
                        }
                        aria-label="Dismiss notification"
                    >
                        <X size={18} />
                    </button>

                </div>
            )}

            {/* LOADING BUSINESS DETAILS */}

            {openingDetails && (
                <div
                    className="business-action-notification"
                    role="status"
                >
                    <LoaderCircle
                        size={20}
                        className="business-spin"
                    />

                    <span>
                        Loading business details...
                    </span>

                </div>
            )}

            {/* SUMMARY CARD */}

            <div className="business-summary-grid">

                <div className="business-summary-card">

                    <div className="business-summary-icon">
                        <Building2 size={23} />
                    </div>

                    <div>

                        <p>
                            {hasSearch
                                ? "Matching Businesses"
                                : "Total Businesses"}
                        </p>

                        <h2>
                            {loading || error
                                ? "-"
                                : pagination.totalBusinesses}
                        </h2>

                        <span>
                            {hasSearch
                                ? "Matching your search"
                                : "Registered business listings"}
                        </span>

                    </div>

                </div>

            </div>

            {/* BUSINESS LIST */}

            <div className="business-list-container">

                <div className="business-list-header">

                    <div>

                        <h2>All Businesses</h2>

                        <p>
                            Manage and monitor registered businesses.
                        </p>

                    </div>

                    <span className="business-count-badge">
                        {loading || error
                            ? "-"
                            : pagination.totalBusinesses} Records
                    </span>

                </div>

                {/* SEARCH */}

                <BusinessSearch
                    search={search}
                    onSearchChange={handleSearchChange}
                />

                {/* LOADING STATE */}

                {loading && (
                    <div
                        className="business-state-container"
                        role="status"
                    >
                        <LoaderCircle
                            size={35}
                            className="business-spin"
                        />

                        <h3>Loading businesses...</h3>

                        <p>Fetching data from the server.</p>

                    </div>
                )}

                {/* ERROR STATE */}

                {!loading && error && (
                    <div
                        className="business-state-container"
                        role="alert"
                    >
                        <div className="business-error-icon">
                            <AlertCircle size={30} />
                        </div>

                        <h3>Unable to load businesses</h3>

                        <p>{error}</p>

                        <button
                            type="button"
                            className="business-refresh-btn"
                            onClick={handleRefresh}
                        >
                            Try Again
                        </button>

                    </div>
                )}

                {/* EMPTY STATE */}

                {!loading &&
                    !error &&
                    businesses.length === 0 && (

                        <div className="business-state-container">

                            <div className="business-empty-icon">
                                <Database size={32} />
                            </div>

                            <h3>
                                {hasSearch
                                    ? "No matching businesses"
                                    : "No businesses found"}
                            </h3>

                            <p>
                                {hasSearch
                                    ? "Try searching with another keyword."
                                    : "Registered businesses will appear here once they are submitted."}
                            </p>

                        </div>
                    )}

                {/* BUSINESS TABLE */}

                {!loading &&
                    !error &&
                    businesses.length > 0 && (

                        <>

                            <BusinessTable
                                businesses={businesses}
                                onView={
                                    actionsDisabled
                                        ? undefined
                                        : handleViewBusiness
                                }
                                onApprove={
                                    actionsDisabled
                                        ? undefined
                                        : handleApproveBusiness
                                }
                                onReject={
                                    actionsDisabled
                                        ? undefined
                                        : handleRejectBusiness
                                }
                                onToggleStatus={
                                    actionsDisabled
                                        ? undefined
                                        : handleToggleStatus
                                }
                                onDelete={
                                    actionsDisabled
                                        ? undefined
                                        : handleDeleteBusiness
                                }
                            />

                            <BusinessPagination
                                pagination={pagination}
                                onPageChange={handlePageChange}
                            />

                        </>
                    )}

            </div>

            {/* BUSINESS ACTION MODAL */}

            {modal && (
                <BusinessActionModal
                    key={`${modal.type}-${modal.business._id}`}
                    type={modal.type}
                    business={modal.business}
                    onClose={closeModal}
                    onConfirm={handleConfirmAction}
                    submitting={submitting}
                    error={modalError}
                />
            )}

        </section>
    );
}

export default ManageBusinesses;
