import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet,
  History,
  UserCheck,
  Landmark,
  LogOut,
  Shield,
  User,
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

export default function Sidebar({ isOpen, onClose, authUser, onLogout }) {
  const isTeller = authUser?.role === 'TELLER';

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
            <span className="brand-subtitle">
              {isTeller ? 'Bank Teller Console' : 'Client Portal'}
            </span>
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
          <div className={`pov-badge ${isTeller ? 'pov-badge-teller' : 'pov-badge-client'}`}>
            {isTeller ? <Shield size={13} /> : <User size={13} />}
            <span>{isTeller ? 'TELLER POV' : 'CLIENT POV'}</span>
          </div>
          <p className="sidebar-user-name">{authUser?.fullName}</p>
          <p className="sidebar-note">ID: {authUser?.username}</p>
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={onLogout}
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
