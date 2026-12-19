import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import "../Styles/BusinessPagination.css";

function BusinessPagination({
    pagination,
    onPageChange,
}) {

    const {
        currentPage = 1,
        limit = 10,
        totalBusinesses = 0,
        totalPages = 0,
    } = pagination;

    if (totalBusinesses === 0) {
        return null;
    }

    const startRecord =
        (currentPage - 1) * limit + 1;

    const endRecord = Math.min(
        currentPage * limit,
        totalBusinesses
    );

    // GENERATE VISIBLE PAGE NUMBERS

    const getVisiblePages = () => {

        if (totalPages <= 5) {

            return Array.from(
                { length: totalPages },
                (_, index) => index + 1
            );

        }

        if (currentPage <= 3) {
            return [1, 2, 3, 4, "...", totalPages];
        }

        if (currentPage >= totalPages - 2) {

            return [
                1,
                "...",
                totalPages - 3,
                totalPages - 2,
                totalPages - 1,
                totalPages,
            ];

        }

        return [
            1,
            "...",
            currentPage - 1,
            currentPage,
            currentPage + 1,
            "...",
            totalPages,
        ];

    };

    return (

        <div className="business-pagination">

            {/* RECORD INFORMATION */}

            <p className="business-pagination-info">

                Showing <strong>{startRecord}</strong> to{" "}

                <strong>{endRecord}</strong> of{" "}

                <strong>{totalBusinesses}</strong> businesses

            </p>

            {/* PAGINATION CONTROLS */}

            {totalPages > 1 && (

                <nav
                    className="business-pagination-controls"
                    aria-label="Business pagination"
                >

                    {/* PREVIOUS */}

                    <button
                        type="button"
                        className="business-page-btn"
                        disabled={currentPage <= 1}
                        aria-label="Previous page"
                        onClick={() =>
                            onPageChange(currentPage - 1)
                        }
                    >

                        <ChevronLeft size={17} />

                    </button>

                    {/* PAGE NUMBERS */}

                    {getVisiblePages().map((page, index) => (

                        page === "..." ? (

                            <span
                                key={`ellipsis-${index}`}
                                className="business-page-ellipsis"
                            >
                                ...
                            </span>

                        ) : (

                            <button
                                key={page}
                                type="button"
                                className={`business-page-btn ${
                                    currentPage === page
                                        ? "business-page-active"
                                        : ""
                                }`}
                                aria-current={
                                    currentPage === page
                                        ? "page"
                                        : undefined
                                }
                                onClick={() => onPageChange(page)}
                            >

                                {page}

                            </button>

                        )

                    ))}

                    {/* NEXT */}

                    <button
                        type="button"
                        className="business-page-btn"
                        disabled={currentPage >= totalPages}
                        aria-label="Next page"
                        onClick={() =>
                            onPageChange(currentPage + 1)
                        }
                    >

                        <ChevronRight size={17} />

                    </button>

                </nav>

            )}

        </div>

    );

}

export default BusinessPagination;