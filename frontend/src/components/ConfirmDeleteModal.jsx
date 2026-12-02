import { AlertTriangle, X } from 'lucide-react';
import './ConfirmDeleteModal.css';

function ConfirmDeleteModal({
  isOpen,
  itemType,
  itemName,
  isDeleting,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="confirm-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Confirm delete ${itemType}`}
      onClick={isDeleting ? undefined : onCancel}
    >
      <div className="confirm-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="confirm-modal-close"
          onClick={onCancel}
          disabled={isDeleting}
          aria-label="Close confirmation"
        >
          <X size={18} />
        </button>

        <div className="confirm-modal-icon" aria-hidden="true">
          <AlertTriangle size={26} />
        </div>

        <h3>Delete {itemType}?</h3>
        <p>
          Are you sure you want to delete <strong>{itemName}</strong>? This action cannot be
          undone.
        </p>

        <div className="confirm-modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : `Yes, Delete ${itemType}`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDeleteModal;
