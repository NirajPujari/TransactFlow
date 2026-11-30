import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  details = [],
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
  isSubmitting = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title-group">
            <span className={`modal-icon modal-icon-${confirmVariant}`}>
              <AlertTriangle size={18} />
            </span>
            <h3 id="confirm-dialog-title">{title}</h3>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-message">{message}</p>

        {details.length > 0 && (
          <div className="modal-details">
            {details.map((item) => (
              <div key={item.label} className="modal-detail-row">
                <span className="modal-detail-label">{item.label}</span>
                <span className="modal-detail-value tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`btn btn-${confirmVariant}`}
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
