
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AdminAuthProvider } from "./Context/AdminAuthContext";

import AdminProtectedRoute from "./Routes/AdminProtectedRoute";
import AdminLayout from "./Layouts/AdminLayout";

import AdminLogin from "./Pages/AdminLogin";
import Dashboard from "./Pages/Dashboard";
import ManageBusinesses from "./Pages/ManageBusinesses";
import ManageProblems from "./Pages/ManageProblems";
import ManageBlogs from "./Pages/ManageBlogs";
import CreateBlog from "./Pages/CreateBlog";
import EditBlog from "./Pages/EditBlog";
import ManageUsers from "./Pages/ManageUsers";
import ManageEnquiries from "./Pages/ManageEnquiries";


// Temporary management page

function ManagementPlaceholder({ title, description }) {
  return (
    <section>
      <h1
        style={{
          fontSize: "30px",
          fontWeight: "800",
          letterSpacing: "-1px",
        }}
      >
        {title}
      </h1>

      <p
        style={{
          marginTop: "10px",
          color: "#77776f",
        }}
      >
        {description}
      </p>

      <div
        style={{
          marginTop: "25px",
          padding: "35px",
          background: "#ffffff",
          border: "1px solid #e2e4dc",
          borderRadius: "12px",
        }}
      >
        This module is currently under development.
      </div>
    </section>
  );
}

// Admin application

function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <Routes>

          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="/login"
            element={<AdminLogin />}
          />

          {/* Protected admin routes */}

          <Route element={<AdminProtectedRoute />}>
            <Route element={<AdminLayout />}>

              <Route
                path="/dashboard"
                element={<Dashboard />}
              />

              <Route
                path="/businesses"
                element={<ManageBusinesses />}
              />

              <Route
                path="/problems"
                element={<ManageProblems />}
              />

              {/* Blog management */}

              <Route
                path="/blogs"
                element={<ManageBlogs />}
              />

              <Route
                path="/blogs/create"
                element={<CreateBlog />}
              />

              <Route
                path="/blogs/edit/:blogId"
                element={<EditBlog />}
              />

              {/* Users management */}

              <Route
                path="/users"
                element={<ManageUsers />}
              />

              {/* Enquiries management */}


              <Route
                path="/enquiries"
                element={<ManageEnquiries />}
              />

              {/* Settings */}

              <Route
                path="/settings"
                element={
                  <ManagementPlaceholder
                    title="Settings"
                    description="Manage admin workspace settings."
                  />
                }
              />

            </Route>
          </Route>

          {/* Unknown routes */}

          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />

        </Routes>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}

export default App;
