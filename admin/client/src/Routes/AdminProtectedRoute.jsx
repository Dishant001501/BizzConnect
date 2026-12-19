import { Navigate, Outlet } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import { useAdminAuth } from "../Context/AdminAuthContext";

function AdminProtectedRoute() {

    const { loading, isAuthenticated } = useAdminAuth();

    if (loading) {
        return (
            <div className="admin-session-loader">
                <LoaderCircle size={32} />
                <p>Verifying admin session...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default AdminProtectedRoute;