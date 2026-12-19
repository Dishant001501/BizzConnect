
import { useEffect, useState } from "react";

import {
    Mail,
    Search,
    LoaderCircle,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import EnquiryTable from "../Components/EnquiryTable";
import EnquiryMessageModal from "../Components/EnquiryMessageModal";

import { getAllEnquiries } from "../Services/adminEnquiryService";

import "../Styles/ManageEnquiries.css";

function ManageEnquiries() {

    const [enquiries, setEnquiries] = useState([]);
    const [totalEnquiries, setTotalEnquiries] = useState(0);

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [refreshKey, setRefreshKey] = useState(0);

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalEnquiries: 0,
        totalPages: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedEnquiry, setSelectedEnquiry] = useState(null);

    // Fetch enquiries

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");

        const timer = setTimeout(async () => {

            try {
                const response = await getAllEnquiries({
                    search,
                    page,
                    limit: 10,
                    signal: controller.signal,
                });

                if (controller.signal.aborted) return;

                const lastPage = Math.max(
                    1,
                    response.pagination.totalPages
                );

                if (page > lastPage) {
                    setPage(lastPage);
                    return;
                }

                setEnquiries(response.enquiries);
                setTotalEnquiries(response.stats.totalEnquiries);
                setPagination(response.pagination);

            } catch (err) {

                if (controller.signal.aborted) return;

                setEnquiries([]);

                setError(
                    err.response?.data?.message ||
                    "Unable to fetch enquiries."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }

        }, 250);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };

    }, [search, page, refreshKey]);

    const handleSearch = (event) => {
        setLoading(true);
        setSearch(event.target.value);
        setPage(1);
    };

    return (
        <main className="manage-enquiries-page">

            {/* PAGE HEADER */}

            <div className="enquiries-header">
                <h1>Manage Enquiries</h1>
                <p>Review and respond to incoming enquiries.</p>
            </div>

            {/* STATISTICS */}

            <div className="enquiries-stat-card">

                <div className="enquiries-stat-icon">
                    <Mail size={24} />
                </div>

                <div>
                    <p>Total Enquiries</p>
                    <h2>{totalEnquiries}</h2>
                </div>

            </div>

            {/* ENQUIRIES TABLE */}

            <section className="enquiries-card">

                <div className="enquiries-toolbar">

                    <div>
                        <h2>Incoming Messages</h2>
                        <p>Messages submitted through Contact Us.</p>
                    </div>

                    <div className="enquiries-search">

                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Search enquiries..."
                            value={search}
                            maxLength={100}
                            onChange={handleSearch}
                            aria-label="Search enquiries"
                        />

                    </div>

                </div>

                {loading ? (

                    <div className="enquiries-empty">
                        <LoaderCircle
                            size={32}
                            className="enquiries-spinner"
                        />
                        <p>Loading enquiries...</p>
                    </div>

                ) : error ? (

                    <div className="enquiries-empty enquiries-error">

                        <AlertCircle size={32} />

                        <p role="alert">{error}</p>

                        <button
                            type="button"
                            className="enquiry-view-btn"
                            onClick={() =>
                                setRefreshKey((previous) => previous + 1)
                            }
                        >
                            Try Again
                        </button>

                    </div>

                ) : (

                    <EnquiryTable
                        enquiries={enquiries}
                        onView={setSelectedEnquiry}
                    />

                )}

                {/* PAGINATION */}

                {!loading && !error && pagination.totalPages > 0 && (

                    <div className="enquiries-pagination">

                        <p>
                            Showing {(page - 1) * 10 + 1}–
                            {Math.min(
                                page * 10,
                                pagination.totalEnquiries
                            )}
                            {" "}of {pagination.totalEnquiries} enquiries
                        </p>

                        <div className="enquiries-pagination-buttons">

                            <button
                                type="button"
                                disabled={page <= 1}
                                aria-label="Previous page"
                                onClick={() => {
                                    setLoading(true);
                                    setPage((previous) => previous - 1);
                                }}
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <span>
                                {page} / {pagination.totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={page >= pagination.totalPages}
                                aria-label="Next page"
                                onClick={() => {
                                    setLoading(true);
                                    setPage((previous) => previous + 1);
                                }}
                            >
                                <ChevronRight size={18} />
                            </button>

                        </div>

                    </div>

                )}

            </section>

            {/* MESSAGE MODAL */}

            <EnquiryMessageModal
                enquiry={selectedEnquiry}
                onClose={() => setSelectedEnquiry(null)}
            />

        </main>
    );
}

export default ManageEnquiries;
