import { Link } from 'react-router-dom';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  History,
  Wallet,
  TrendingUp,
  TrendingDown,
  CreditCard,
  RefreshCw,
} from 'lucide-react';
import LoadingState from '../components/LoadingState';
import TransactionBadge from '../components/TransactionBadge';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function DashboardPage({
  authUser,
  accountDetails,
  transactions,
  loading,
  onRefresh,
}) {
  const isTeller = authUser?.role === 'TELLER';
  if (loading && !accountDetails) {
    return <LoadingState message="Loading account dashboard..." />;
  }

  if (!accountDetails) {
    return (
      <div className="empty-card">
        <h3>No Account Selected</h3>
        <p>Select or load an account to view your financial dashboard.</p>
      </div>
    );
  }

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">
            {isTeller ? 'Teller Operations Dashboard' : 'My Account Dashboard'}
          </h1>
          <p className="page-subtitle">
            {isTeller ? 'Operating on client account: ' : 'Welcome back, '}
            <strong>{accountDetails.accountHolder}</strong> &middot;{' '}
            <span className="mono-chip">{accountDetails.accountNumber}</span>
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onRefresh}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? 'spinner-icon' : ''} />
          Refresh
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card stat-card-primary">
          <div className="stat-card-header">
            <span className="stat-label">Current Balance</span>
            <span className="stat-icon stat-icon-blue">
              <CreditCard size={18} />
            </span>
          </div>
          <div className="stat-value tabular-nums">
            {formatCurrency(accountDetails.balance)}
          </div>
          <p className="stat-meta">Available for immediate withdrawal</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Total Deposits</span>
            <span className="stat-icon stat-icon-green">
              <TrendingUp size={18} />
            </span>
          </div>
          <div className="stat-value stat-value-success tabular-nums">
            +{formatCurrency(accountDetails.totalDeposits)}
          </div>
          <p className="stat-meta">Cumulative credits</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Total Withdrawals</span>
            <span className="stat-icon stat-icon-red">
              <TrendingDown size={18} />
            </span>
          </div>
          <div className="stat-value stat-value-danger tabular-nums">
            -{formatCurrency(accountDetails.totalWithdrawals)}
          </div>
          <p className="stat-meta">Cumulative debits</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Quick Actions</h2>
          <span className="card-caption">Perform common account operations</span>
        </div>
        <div className="quick-actions-grid">
          <Link to="/deposit" className="quick-action-btn quick-action-deposit">
            <ArrowDownCircle size={20} />
            <div>
              <span className="qa-title">Deposit Money</span>
              <span className="qa-desc">Add funds to your account</span>
            </div>
          </Link>

          <Link to="/withdraw" className="quick-action-btn quick-action-withdraw">
            <ArrowUpCircle size={20} />
            <div>
              <span className="qa-title">Withdraw Money</span>
              <span className="qa-desc">Deduct funds securely</span>
            </div>
          </Link>

          <Link to="/balance" className="quick-action-btn">
            <Wallet size={20} />
            <div>
              <span className="qa-title">Balance Enquiry</span>
              <span className="qa-desc">Verify live ledger balance</span>
            </div>
          </Link>

          <Link to="/transactions" className="quick-action-btn">
            <History size={20} />
            <div>
              <span className="qa-title">Transaction History</span>
              <span className="qa-desc">View full ledger statements</span>
            </div>
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2>Recent Transactions</h2>
            <span className="card-caption">Latest 5 activities on {accountDetails.accountNumber}</span>
          </div>
          <Link to="/transactions" className="text-link">
            View all &rarr;
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="empty-inline">
            <p>No transactions recorded yet for this account.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Date &amp; Time</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx) => {
                  const isDeposit = tx.transactionType === 'DEPOSIT';
                  return (
                    <tr key={tx.transactionId}>
                      <td className="mono-cell">#{tx.transactionId}</td>
                      <td>
                        <TransactionBadge type={tx.transactionType} />
                      </td>
                      <td>{tx.description || '—'}</td>
                      <td className="muted-cell">{formatDateTime(tx.transactionDate)}</td>
                      <td
                        className={`text-right amount-cell tabular-nums ${
                          isDeposit ? 'amount-positive' : 'amount-negative'
                        }`}
                      >
                        {isDeposit ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </td>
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
