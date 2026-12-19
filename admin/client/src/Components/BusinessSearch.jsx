import { Search, X } from "lucide-react";

import "../Styles/BusinessSearch.css";

function BusinessSearch({ search, onSearchChange }) {

    return (

        <div className="business-search-container">

            <div className="business-search-box">

                <Search size={18} />

                <input
                    type="search"
                    placeholder="Search businesses..."
                    aria-label="Search businesses"
                    value={search}
                    onChange={(event) =>
                        onSearchChange(event.target.value)
                    }
                />

                {search && (

                    <button
                        type="button"
                        className="business-search-clear"
                        onClick={() => onSearchChange("")}
                        aria-label="Clear search"
                    >

                        <X size={16} />

                    </button>

                )}

            </div>

        </div>

    );

}

export default BusinessSearch;