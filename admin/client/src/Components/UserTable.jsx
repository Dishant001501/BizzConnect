
import { Trash2, Users } from "lucide-react";

function UserTable({
  users = [],
  role = "user",
  onDelete,
  deletingId = null,
}) {
  const isBusinessOwner = role === "businessOwner";

  const formatDate = (date) => {
    if (!date) return "—";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "—";

    return value.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (users.length === 0) {
    return (
      <div className="users-empty-state">
        <Users size={36} />

        <h3>
          No {isBusinessOwner ? "business owners" : "users"} found
        </h3>

        <p>No matching accounts are available.</p>
      </div>
    );
  }

  return (
    <div className="users-table-wrapper">
      <table className="users-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email Address</th>

            {isBusinessOwner && (
              <>
                <th>Business Name</th>
                <th>Business Type</th>
              </>
            )}

            <th>Registered On</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>
                <div className="user-name-cell">
                  <div className="user-avatar">
                    {(user.name || "U")
                      .trim()
                      .charAt(0)
                      .toUpperCase() || "U"}
                  </div>

                  <span>{user.name || "—"}</span>
                </div>
              </td>

              <td>{user.email || "—"}</td>

              {isBusinessOwner && (
                <>
                  <td>{user.businessName || "—"}</td>
                  <td>{user.businessType || "—"}</td>
                </>
              )}

              <td>{formatDate(user.createdAt)}</td>

              <td>
                <button
                  type="button"
                  className="user-delete-btn"
                  onClick={() => onDelete(user)}
                  disabled={Boolean(deletingId)}
                  aria-label={`Delete ${user.name || "user"}`}
                >
                  <Trash2 size={15} />

                  {deletingId === user._id
                    ? "Deleting..."
                    : "Delete"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserTable;
