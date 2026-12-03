import { useState, useEffect, useCallback } from 'react';
import { History, RefreshCw } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import NotificationBanner from '../components/NotificationBanner';
import TransactionBadge from '../components/TransactionBadge';
import { getTransactions, getErrorMessage } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const FILTER_OPTIONS = [
  { value: '', label: 'All Transactions' },
  { value: 'DEPOSIT', label: 'Deposits' },
  { value: 'WITHDRAWAL', label: 'Withdrawals' },
];

export default function TransactionHistoryPage({
  authUser,
  accounts,
  selectedAccountId,
  onSelectAccount,
}) {
  const isTeller = authUser?.role === 'TELLER';
  const accountId = selectedAccountId || '';
  const [typeFilter, setTypeFilter] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorNotification, setErrorNotification] = useState(null);

  const loadTransactions = useCallback(async (id, filter) => {
    if (!id) return;
    setLoading(true);
    setErrorNotification(null);
    try {
      const data = await getTransactions(id, filter);
      setTransactions(data);
    } catch (error) {
      setErrorNotification({
        type: 'error',
        message: getErrorMessage(error, 'Unable to load transaction history.'),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!accountId) return;
    let cancelled = false;
    getTransactions(accountId, typeFilter)
      .then((data) => {
        if (!cancelled) {
          setTransactions(data);
          setErrorNotification(null);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorNotification({
            type: 'error',
            message: getErrorMessage(error, 'Unable to load transaction history.'),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [accountId, typeFilter]);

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
          <h1 className="page-title">Transaction History</h1>
          <p className="page-subtitle">
            Complete ledger of deposits and withdrawals, newest first.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => loadTransactions(accountId, typeFilter)}
          disabled={loading || !accountId}
        >
          <RefreshCw size={16} className={loading ? 'spinner-icon' : ''} />
          Refresh
        </button>
      </div>

      <NotificationBanner
        notification={errorNotification}
        onDismiss={() => setErrorNotification(null)}
      />

      <div className="card">
        <div className="filter-toolbar">
          {isTeller && (
            <div className="form-group filter-account-select">
              <label htmlFor="history-account">Client Account</label>
              <select
                id="history-account"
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
          )}

          <div className="filter-group">
            <span className="filter-label">Filter by Type</span>
            <div className="filter-pills" role="group" aria-label="Transaction type filter">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={`filter-pill ${typeFilter === opt.value ? 'filter-pill-active' : ''}`}
                  onClick={() => setTypeFilter(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <LoadingState message="Loading transaction records..." />
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <History size={32} className="empty-icon" />
            <h3>No Transactions Found</h3>
            <p>
              {typeFilter
                ? `No ${typeFilter.toLowerCase()} transactions recorded for this account.`
                : 'This account does not have any transactions yet.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date &amp; Time</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const isDeposit = tx.transactionType === 'DEPOSIT';
                  return (
                    <tr key={tx.transactionId}>
                      <td className="mono-cell">#{tx.transactionId}</td>
                      <td>
                        <TransactionBadge type={tx.transactionType} />
                      </td>
                      <td
                        className={`amount-cell tabular-nums ${
                          isDeposit ? 'amount-positive' : 'amount-negative'
                        }`}
                      >
                        {isDeposit ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </td>
                      <td className="muted-cell">{formatDateTime(tx.transactionDate)}</td>
                      <td>{tx.description || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
