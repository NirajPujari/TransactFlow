import { useState } from 'react';
import { ArrowDownCircle } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import NotificationBanner from '../components/NotificationBanner';
import { depositFunds, getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatters';

const QUICK_AMOUNTS = [100, 500, 1000, 2500];

export default function DepositPage({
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
      return 'Please enter a valid deposit amount greater than zero.';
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

  const handleConfirmDeposit = async (enteredPassword) => {
    setIsSubmitting(true);
    try {
      const response = await depositFunds(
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
        message: `${response.message} New balance: ${formatCurrency(response.balance)}.`,
      });

      if (onTransactionSuccess) {
        await onTransactionSuccess(Number(accountId));
      }
    } catch (error) {
      setShowConfirm(false);
      setNotification({
        type: 'error',
        message: getErrorMessage(error, 'Failed to process deposit.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Deposit Funds</h1>
          <p className="page-subtitle">
            Credit money into an active TransactFlow account.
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
            <h2>Deposit Form</h2>
            <span className="card-caption">All deposits are recorded immediately</span>
          </div>

          <form onSubmit={handleSubmit} className="form-stack" noValidate>
            {isTeller ? (
              <div className="form-group">
                <label htmlFor="deposit-account">Client Account</label>
                <select
                  id="deposit-account"
                  value={accountId}
                  onChange={handleAccountChange}
                  className="form-control"
                  required
                >
                  {accounts.map((acc) => (
                    <option key={acc.accountId} value={acc.accountId}>
                      {acc.accountHolder} — {acc.accountNumber} ({formatCurrency(acc.balance)})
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

            <div className="form-group">
              <label htmlFor="deposit-amount">Deposit Amount (USD)</label>
              <input
                id="deposit-amount"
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
              <div className="chip-row">
                {QUICK_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="amount-chip"
                    onClick={() => {
                      setAmount(String(preset));
                      setFormError('');
                    }}
                  >
                    +{formatCurrency(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="deposit-description">
                Description <span className="optional-tag">(Optional)</span>
              </label>
              <input
                id="deposit-description"
                type="text"
                maxLength={255}
                placeholder="e.g., Client invoice payment or cash deposit"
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
                className="btn btn-success btn-lg"
                disabled={isSubmitting || accounts.length === 0}
              >
                <ArrowDownCircle size={18} />
                Deposit Money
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
                <span>Current Balance</span>
                <strong className="tabular-nums">
                  {formatCurrency(selectedAccount.balance)}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        title="Confirm Deposit"
        message="Please review the deposit details before confirming."
        details={[
          {
            label: 'Account',
            value: selectedAccount
              ? `${selectedAccount.accountHolder} (${selectedAccount.accountNumber})`
              : '',
          },
          { label: 'Deposit Amount', value: formatCurrency(amount) },
          {
            label: 'Description',
            value: description.trim() || 'Cash deposit',
          },
        ]}
        confirmLabel="Confirm Deposit"
        confirmVariant="success"
        isSubmitting={isSubmitting}
        requirePassword
        username={authUser?.username}
        onConfirm={handleConfirmDeposit}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
