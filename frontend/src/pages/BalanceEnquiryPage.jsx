import { useState, useEffect, useCallback } from 'react';
import { Wallet, RefreshCw, ShieldCheck } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import NotificationBanner from '../components/NotificationBanner';
import { getAccountBalance, getErrorMessage } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function BalanceEnquiryPage({
  authUser,
  accounts,
  selectedAccountId,
  onSelectAccount,
}) {
  const isTeller = authUser?.role === 'TELLER';
  const accountId = selectedAccountId || '';
  const [balanceData, setBalanceData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorNotification, setErrorNotification] = useState(null);

  const fetchBalance = useCallback(async (id) => {
    if (!id) return;
    setLoading(true);
    setErrorNotification(null);
    try {
      const data = await getAccountBalance(id);
      setBalanceData(data);
    } catch (error) {
      setErrorNotification({
        type: 'error',
        message: getErrorMessage(error, 'Failed to fetch account balance.'),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!accountId) return;
    let cancelled = false;
    getAccountBalance(accountId)
      .then((data) => {
        if (!cancelled) {
          setBalanceData(data);
          setErrorNotification(null);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorNotification({
            type: 'error',
            message: getErrorMessage(error, 'Failed to fetch account balance.'),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [accountId]);

  const handleAccountChange = (e) => {
    const newId = Number(e.target.value);
    if (onSelectAccount) {
      onSelectAccount(newId);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Balance Enquiry</h1>
          <p className="page-subtitle">
            Verify the real-time account balance directly from the database.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => fetchBalance(accountId)}
          disabled={loading || !accountId}
        >
          <RefreshCw size={16} className={loading ? 'spinner-icon' : ''} />
          Check Live Balance
        </button>
      </div>

      <NotificationBanner
        notification={errorNotification}
        onDismiss={() => setErrorNotification(null)}
      />

      {isTeller && (
        <div className="card">
          <div className="form-group">
            <label htmlFor="balance-account">Select Client Account</label>
            <select
              id="balance-account"
              value={accountId}
              onChange={handleAccountChange}
              className="form-control"
            >
              {accounts.map((acc) => (
                <option key={acc.accountId} value={acc.accountId}>
                  {acc.accountHolder} — {acc.accountNumber}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {loading && !balanceData ? (
        <LoadingState message="Fetching live balance..." />
      ) : balanceData ? (
        <div className="card balance-hero-card">
          <div className="balance-hero-top">
            <div className="balance-badge">
              <Wallet size={20} />
              <span>Verified Ledger Balance</span>
            </div>
            <span className="status-pill">
              <ShieldCheck size={14} />
              Active Account
            </span>
          </div>

          <div className="balance-hero-amount tabular-nums">
            {formatCurrency(balanceData.balance)}
          </div>

          <div className="balance-meta-grid">
            <div className="balance-meta-item">
              <span className="meta-label">Account Holder</span>
              <span className="meta-value">{balanceData.accountHolder}</span>
            </div>
            <div className="balance-meta-item">
              <span className="meta-label">Account Number</span>
              <span className="meta-value mono-chip">{balanceData.accountNumber}</span>
            </div>
            <div className="balance-meta-item">
              <span className="meta-label">Account ID</span>
              <span className="meta-value">#{balanceData.accountId}</span>
            </div>
            <div className="balance-meta-item">
              <span className="meta-label">Last Checked</span>
              <span className="meta-value">{formatDateTime(balanceData.retrievedAt)}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
