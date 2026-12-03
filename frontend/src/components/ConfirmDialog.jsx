import { useState } from 'react';
import { AlertTriangle, Lock, X } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  details = [],
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
  isSubmitting = false,
  requirePassword = false,
  username = '',
  onConfirm,
  onCancel,
}) {
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  if (!isOpen) return null;

  const handleConfirmClick = () => {
    if (requirePassword && !password) {
      setPasswordError('Please enter your password to authorize this transaction.');
      return;
    }
    setPasswordError('');
    const entered = password;
    setPassword('');
    onConfirm(entered);
  };

  const handleCancelClick = () => {
    setPassword('');
    setPasswordError('');
    onCancel();
  };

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
            onClick={handleCancelClick}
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

        {requirePassword && (
          <div className="form-group">
            <label htmlFor="confirm-auth-password" className="auth-label-inline">
              <Lock size={14} />
              Authorize as <strong>{username}</strong>
            </label>
            <input
              id="confirm-auth-password"
              type="password"
              placeholder="Enter your password to confirm"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setPasswordError('');
              }}
              className="form-control"
              autoFocus
              disabled={isSubmitting}
            />
            {passwordError && (
              <span className="inline-error-text">{passwordError}</span>
            )}
          </div>
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCancelClick}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`btn btn-${confirmVariant}`}
            onClick={handleConfirmClick}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
