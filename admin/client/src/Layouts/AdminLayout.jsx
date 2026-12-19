import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import AdminSidebar from "../Components/AdminSidebar";
import AdminHeader from "../Components/AdminHeader";

import "../Styles/AdminLayout.css";

function AdminLayout() {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const openSidebar = () => {
        setSidebarOpen(true);
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    // CLOSE SIDEBAR WITH ESCAPE KEY

    useEffect(() => {

        const handleKeyDown = (event) => {

            if (event.key === "Escape") {
                setSidebarOpen(false);
            }

        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };

    }, []);

    return (
        <div className="admin-layout">

            {/* MOBILE SIDEBAR OVERLAY */}

            {sidebarOpen && (

                <div
                    className="admin-sidebar-overlay"
                    onClick={closeSidebar}
                    aria-hidden="true"
                />

            )}

            {/* SIDEBAR */}

            <AdminSidebar
                isOpen={sidebarOpen}
                onClose={closeSidebar}
            />

            {/* MAIN WORKSPACE */}

            <div className="admin-main-workspace">

                {/* HEADER */}

                <AdminHeader
                    onMenuClick={openSidebar}
                />

                {/* DYNAMIC PAGE CONTENT */}

                <main className="admin-main-content">

                    <Outlet />

                </main>

            </div>

        </div>
    );
}

export default AdminLayout;