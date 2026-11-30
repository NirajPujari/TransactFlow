import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet,
  History,
  UserCheck,
  Landmark,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/deposit', label: 'Deposit', icon: ArrowDownCircle },
  { to: '/withdraw', label: 'Withdraw', icon: ArrowUpCircle },
  { to: '/balance', label: 'Balance Enquiry', icon: Wallet },
  { to: '/transactions', label: 'Transaction History', icon: History },
  { to: '/account', label: 'Account Info', icon: UserCheck },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Landmark size={20} />
          </div>
          <div className="brand-text">
            <span className="brand-name">TransactFlow</span>
            <span className="brand-subtitle">Banking Console</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'nav-link-active' : ''}`
              }
              onClick={onClose}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-status">
            <span className="status-dot" />
            <span>Simulated Ledger</span>
          </div>
          <p className="sidebar-note">Spring JDBC + MySQL</p>
        </div>
      </aside>
    </>
  );
}
