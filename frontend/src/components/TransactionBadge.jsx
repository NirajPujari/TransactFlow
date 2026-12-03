import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export default function TransactionBadge({ type }) {
  const isDeposit = type === 'DEPOSIT';
  return (
    <span className={`tx-badge ${isDeposit ? 'tx-badge-deposit' : 'tx-badge-withdrawal'}`}>
      {isDeposit ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
      {isDeposit ? 'Deposit' : 'Withdrawal'}
    </span>
  );
}
