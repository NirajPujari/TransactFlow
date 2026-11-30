import { UserCheck, ShieldCheck } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function AccountInfoPage({ accountDetails, loading }) {
  if (loading && !accountDetails) {
    return <LoadingState message="Loading account information..." />;
  }

  if (!accountDetails) {
    return (
      <div className="empty-card">
        <h3>No Account Selected</h3>
        <p>Select an account from the top bar to view its details.</p>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Account Information</h1>
          <p className="page-subtitle">
            Registered holder profile and account summary.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="title-with-icon">
            <UserCheck size={20} />
            <h2>Account Profile</h2>
          </div>
          <span className="status-pill">
            <ShieldCheck size={14} />
            Active
          </span>
        </div>

        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Account Holder</span>
            <span className="info-value">{accountDetails.accountHolder}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Account Number</span>
            <span className="info-value mono-chip">{accountDetails.accountNumber}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Account ID</span>
            <span className="info-value">#{accountDetails.accountId}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Opened On</span>
            <span className="info-value">{formatDateTime(accountDetails.createdAt)}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Current Balance</span>
            <span className="info-value tabular-nums">
              {formatCurrency(accountDetails.balance)}
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Total Deposits</span>
            <span className="info-value amount-positive tabular-nums">
              +{formatCurrency(accountDetails.totalDeposits)}
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Total Withdrawals</span>
            <span className="info-value amount-negative tabular-nums">
              -{formatCurrency(accountDetails.totalWithdrawals)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
