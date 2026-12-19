
import { useEffect, useRef, useState } from "react";

import {
  Users,
  UserRound,
  Building2,
  Search,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

import UserTable from "../Components/UserTable";
import UserDeleteModal from "../Components/UserDeleteModal";

import {
  getAllUsers,
  deleteUser,
} from "../Services/adminUserService";

import "../Styles/ManageUsers.css";

function ManageUsers() {
  const [role, setRole] = useState("businessOwner");
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [stats, setStats] = useState({
    totalUsers: 0,
    normalUsers: 0,
    businessOwners: 0,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalUsers: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const deletingRef = useRef(false);
  const previousFocusRef = useRef(null);

  // Fetch users
  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const response = await getAllUsers({
          role,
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

        setUsers(response.users);
        setStats(response.stats);
        setPagination(response.pagination);

      } catch (err) {
        if (controller.signal.aborted) return;

        setUsers([]);
        setError(
          err.response?.data?.message ||
          "Unable to fetch users."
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
  }, [role, search, page, refreshKey]);

  // Change user category
  const handleRoleChange = (newRole) => {
    if (role === newRole) return;

    setLoading(true);
    setRole(newRole);
    setPage(1);
    setSearch("");
    setSuccess("");
  };

  // Search users
  const handleSearch = (event) => {
    setLoading(true);
    setSearch(event.target.value);
    setPage(1);
  };

  // Open confirmation modal
  const handleDeleteClick = (user) => {
    previousFocusRef.current = document.activeElement;

    setSelectedUser(user);
    setDeleteError("");
    setSuccess("");
  };

  const closeModal = () => {
    if (deletingRef.current) return;

    setSelectedUser(null);
    setDeleteError("");
  };

  // Modal keyboard accessibility
  useEffect(() => {
    if (!selectedUser) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !deletingRef.current) {
        setSelectedUser(null);
        setDeleteError("");
      }

      if (event.key === "Tab") {
        const modal = document.querySelector(
          ".user-delete-modal"
        );

        if (!modal) return;

        const buttons = modal.querySelectorAll(
          "button:not(:disabled)"
        );

        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (!first) {
          event.preventDefault();
          return;
        }

        if (!modal.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [selectedUser]);

  // Delete selected user
  const handleConfirmDelete = async (id) => {
    if (deletingRef.current) return;

    deletingRef.current = true;

    setDeletingId(id);
    setDeleteError("");

    try {
      const response = await deleteUser(id);

      setSuccess(
        response.message || "User deleted successfully."
      );

      setSelectedUser(null);
      setLoading(true);

      if (users.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      }

      setRefreshKey((previous) => previous + 1);

    } catch (err) {
      setDeleteError(
        err.response?.data?.message ||
        "Unable to confirm deletion. Please check the user list."
      );

    } finally {
      deletingRef.current = false;
      setDeletingId(null);
    }
  };

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: Users,
    },
    {
      label: "Business Owners",
      value: stats.businessOwners,
      icon: Building2,
    },
    {
      label: "Normal Users",
      value: stats.normalUsers,
      icon: UserRound,
    },
  ];

  return (
    <main className="manage-users-page">

      {/* Page heading */}

      <div className="manage-users-header">
        <h1>Manage Users</h1>
        <p>View and manage registered Bizzconnect accounts.</p>
      </div>

      {/* Statistics */}

      <div className="users-stats-grid">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div className="users-stat-card" key={label}>
            <div className="users-stat-icon">
              <Icon size={22} />
            </div>

            <div>
              <p>{label}</p>
              <h2>{value}</h2>
            </div>
          </div>
        ))}
      </div>

      {/* Success message */}

      {success && (
        <div className="users-success-alert" role="status">
          {success}
        </div>
      )}

      <section className="users-management-card">

        {/* User category tabs */}

        <div className="users-toolbar">
          <div className="users-tabs">

            <button
              type="button"
              className={`users-tab ${
                role === "businessOwner" ? "active" : ""
              }`}
              onClick={() => handleRoleChange("businessOwner")}
              aria-pressed={role === "businessOwner"}
            >
              <Building2 size={17} />
              Business Owners
              <span>{stats.businessOwners}</span>
            </button>

            <button
              type="button"
              className={`users-tab ${
                role === "user" ? "active" : ""
              }`}
              onClick={() => handleRoleChange("user")}
              aria-pressed={role === "user"}
            >
              <UserRound size={17} />
              Normal Users
              <span>{stats.normalUsers}</span>
            </button>

          </div>

          {/* Search */}

          <div className="users-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={handleSearch}
              placeholder="Search users..."
              aria-label="Search users"
              maxLength={100}
            />
          </div>
        </div>

        {/* Loading, error and users table */}

        {loading ? (
          <div className="users-loading-state">
            <LoaderCircle
              size={30}
              className="users-spinner"
            />
            <p>Loading users...</p>
          </div>
        ) : error ? (
          <div className="users-error-state" role="alert">
            <AlertCircle size={30} />
            <p>{error}</p>

            <button
              type="button"
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
            >
              Try Again
            </button>
          </div>
        ) : (
          <UserTable
            users={users}
            role={role}
            onDelete={handleDeleteClick}
            deletingId={deletingId}
          />
        )}

        {/* Pagination */}

        {!loading && !error && pagination.totalPages > 0 && (
          <div className="users-pagination">

            <p>
              Showing {(page - 1) * 10 + 1}–
              {Math.min(page * 10, pagination.totalUsers)}
              {" "}of {pagination.totalUsers} accounts
            </p>

            <div className="users-pagination-actions">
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

      {/* Delete confirmation */}

      <UserDeleteModal
        user={selectedUser}
        onClose={closeModal}
        onConfirm={handleConfirmDelete}
        deleting={Boolean(deletingId)}
        error={deleteError}
      />

    </main>
  );
}

export default ManageUsers;
