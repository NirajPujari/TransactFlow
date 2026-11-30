import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading account data...' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <Loader2 size={24} className="spinner-icon" />
      <span>{message}</span>
    </div>
  );
}
