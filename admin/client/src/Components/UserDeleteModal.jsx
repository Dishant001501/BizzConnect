
import { AlertTriangle, X, Trash2, LoaderCircle } from "lucide-react";

function UserDeleteModal({
  user,
  onClose,
  onConfirm,
  deleting = false,
  error = "",
}) {
  if (!user) return null;

  const isBusinessOwner = user.role === "businessOwner";

  return (
    <div
      className="user-modal-overlay"
      onClick={() => !deleting && onClose()}
    >
      <div
        className="user-delete-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="user-delete-title"
        aria-describedby="user-delete-description"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="user-modal-close"
          onClick={onClose}
          disabled={deleting}
          aria-label="Close confirmation"
        >
          <X size={20} />
        </button>

        <div className="user-modal-icon">
          <AlertTriangle size={28} />
        </div>

        <h2 id="user-delete-title">
          Delete {isBusinessOwner ? "Business Owner" : "User"}?
        </h2>

        <p id="user-delete-description">
          Are you sure you want to permanently delete this account?
        </p>

        <div className="user-modal-details">
          <strong>{user.name}</strong>
          <span>{user.email}</span>

          {isBusinessOwner && (
            <span>{user.businessName}</span>
          )}
        </div>

        <div className="user-modal-warning">
          This action cannot be undone. Associated problems,
          likes and business listings will also be removed,
          if applicable.
        </div>

        {error && (
          <div className="user-modal-error" role="alert">
            {error}
          </div>
        )}

        <div className="user-modal-actions">
          <button
            type="button"
            className="user-modal-cancel"
            onClick={onClose}
            disabled={deleting}
            autoFocus
          >
            Cancel
          </button>

          <button
            type="button"
            className="user-modal-confirm"
            onClick={() => onConfirm(user._id)}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <LoaderCircle
                  size={17}
                  className="users-spinner"
                />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={17} />
                Delete Account
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserDeleteModal;
