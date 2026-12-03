import { useState } from 'react';
import { ArrowUpCircle } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import NotificationBanner from '../components/NotificationBanner';
import { withdrawFunds, getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatters';

export default function WithdrawPage({
  authUser,
  accounts,
  selectedAccountId,
  onSelectAccount,
  onTransactionSuccess,
}) {
  const isTeller = authUser?.role === 'TELLER';
  const accountId = selectedAccountId || '';
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [notification, setNotification] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAccount = accounts.find(
    (acc) => String(acc.accountId) === String(accountId)
  );

  const availableBalance = Number(selectedAccount?.balance ?? 0);

  const handleAccountChange = (e) => {
    const newId = Number(e.target.value);
    if (onSelectAccount) {
      onSelectAccount(newId);
    }
    setFormError('');
  };

  const validateForm = () => {
    if (!accountId || !selectedAccount) {
      return 'Please select a valid bank account.';
    }
    const numericAmount = Number(amount);
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return 'Withdrawal amount must be greater than zero.';
    }
    if (numericAmount > availableBalance) {
      return `Insufficient balance. Available balance is ${formatCurrency(availableBalance)}.`;
    }
    if (description.length > 255) {
      return 'Description must not exceed 255 characters.';
    }
    return '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setNotification(null);
    const validationMessage = validateForm();
    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }
    setFormError('');
    setShowConfirm(true);
  };

  const handleConfirmWithdraw = async (enteredPassword) => {
    setIsSubmitting(true);
    try {
      const response = await withdrawFunds(
        accountId,
        {
          amount: Number(Number(amount).toFixed(2)),
          description: description.trim() || undefined,
        },
        { username: authUser.username, password: enteredPassword }
      );

      setShowConfirm(false);
      setAmount('');
      setDescription('');
      setNotification({
        type: 'success',
        message: `${response.message} Remaining balance: ${formatCurrency(response.balance)}.`,
      });

      if (onTransactionSuccess) {
        await onTransactionSuccess(Number(accountId));
      }
    } catch (error) {
      setShowConfirm(false);
      setNotification({
        type: 'error',
        message: getErrorMessage(error, 'Failed to process withdrawal.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Withdraw Funds</h1>
          <p className="page-subtitle">
            Deduct funds with real-time balance verification.
          </p>
        </div>
      </div>

      <NotificationBanner
        notification={notification}
        onDismiss={() => setNotification(null)}
      />

      <div className="form-layout-grid">
        <div className="card">
          <div className="card-header">
            <h2>Withdrawal Form</h2>
            <span className="card-caption">Overdrafts are strictly prevented</span>
          </div>

          <form onSubmit={handleSubmit} className="form-stack" noValidate>
            {isTeller ? (
              <div className="form-group">
                <label htmlFor="withdraw-account">Client Account</label>
                <select
                  id="withdraw-account"
                  value={accountId}
                  onChange={handleAccountChange}
                  className="form-control"
                  required
                >
                  {accounts.map((acc) => (
                    <option key={acc.accountId} value={acc.accountId}>
                      {acc.accountHolder} — {acc.accountNumber}
                    </option>
                  ))}
                </select>
              </div>
            ) : selectedAccount ? (
              <div className="available-balance-box">
                <span>Your Account</span>
                <strong>
                  {selectedAccount.accountHolder} ({selectedAccount.accountNumber})
                </strong>
              </div>
            ) : null}

            <div className="available-balance-box">
              <span>Available Balance</span>
              <strong className="tabular-nums">
                {formatCurrency(availableBalance)}
              </strong>
            </div>

            <div className="form-group">
              <label htmlFor="withdraw-amount">Withdrawal Amount (USD)</label>
              <input
                id="withdraw-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setFormError('');
                }}
                className="form-control tabular-nums"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="withdraw-description">
                Description <span className="optional-tag">(Optional)</span>
              </label>
              <input
                id="withdraw-description"
                type="text"
                maxLength={255}
                placeholder="e.g., ATM withdrawal or vendor payout"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="form-control"
              />
            </div>

            {formError && (
              <div className="inline-error" role="alert">
                {formError}
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-danger btn-lg"
                disabled={isSubmitting || accounts.length === 0}
              >
                <ArrowUpCircle size={18} />
                Withdraw Money
              </button>
            </div>
          </form>
        </div>

        {selectedAccount && (
          <div className="card summary-side-card">
            <div className="card-header">
              <h2>Account Summary</h2>
            </div>
            <div className="summary-list">
              <div className="summary-row">
                <span>Account Holder</span>
                <strong>{selectedAccount.accountHolder}</strong>
              </div>
              <div className="summary-row">
                <span>Account Number</span>
                <span className="mono-chip">{selectedAccount.accountNumber}</span>
              </div>
              <div className="summary-row">
                <span>Available Balance</span>
                <strong className="tabular-nums">
                  {formatCurrency(availableBalance)}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        title="Confirm Withdrawal"
        message="Please verify the withdrawal amount before proceeding."
        details={[
          {
            label: 'Account',
            value: selectedAccount
              ? `${selectedAccount.accountHolder} (${selectedAccount.accountNumber})`
              : '',
          },
          { label: 'Withdrawal Amount', value: formatCurrency(amount) },
          {
            label: 'Remaining Balance After',
            value: formatCurrency(availableBalance - Number(amount || 0)),
          },
          {
            label: 'Description',
            value: description.trim() || 'Cash withdrawal',
          },
        ]}
        confirmLabel="Confirm Withdrawal"
        confirmVariant="danger"
        isSubmitting={isSubmitting}
        requirePassword
        username={authUser?.username}
        onConfirm={handleConfirmWithdraw}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
