import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Menu, LogOut } from 'lucide-react';
import Sidebar from './components/Sidebar';
import NotificationBanner from './components/NotificationBanner';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import DepositPage from './pages/DepositPage';
import WithdrawPage from './pages/WithdrawPage';
import BalanceEnquiryPage from './pages/BalanceEnquiryPage';
import TransactionHistoryPage from './pages/TransactionHistoryPage';
import AccountInfoPage from './pages/AccountInfoPage';
import {
  getStoredAuth,
  clearAuthSession,
  getAccounts,
  getAccountDetails,
  getTransactions,
  getErrorMessage,
} from './services/api';
import { formatCurrency } from './utils/formatters';
import './App.css';

function AppShell() {
  const [authUser, setAuthUser] = useState(() => getStoredAuth()?.user || null);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [accountDetails, setAccountDetails] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadAccountWorkspace = useCallback(async (targetId) => {
    if (!targetId) return;
    setLoading(true);
    setGlobalError(null);
    try {
      const [details, txList, allAccounts] = await Promise.all([
        getAccountDetails(targetId),
        getTransactions(targetId),
        getAccounts(),
      ]);
      setAccountDetails(details);
      setTransactions(txList);
      setAccounts(allAccounts);
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuthSession();
        setAuthUser(null);
        return;
      }
      setGlobalError({
        type: 'error',
        message: getErrorMessage(error, 'Failed to load account details.'),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authUser) return;
    let isMounted = true;
    async function initialize() {
      setLoading(true);
      setGlobalError(null);
      try {
        const list = await getAccounts();
        if (!isMounted) return;
        setAccounts(list);
        if (list.length > 0) {
          const initialId = authUser.accountId || list[0].accountId;
          setSelectedAccountId(initialId);
          await loadAccountWorkspace(initialId);
        } else {
          setLoading(false);
        }
      } catch (error) {
        if (!isMounted) return;
        if (error.response?.status === 401) {
          clearAuthSession();
          setAuthUser(null);
          return;
        }
        setGlobalError({
          type: 'error',
          message: getErrorMessage(
            error,
            'Could not connect to the banking backend.'
          ),
        });
        setLoading(false);
      }
    }
    initialize();
    return () => {
      isMounted = false;
    };
  }, [authUser, loadAccountWorkspace]);

  const handleLoginSuccess = (user) => {
    setAuthUser(user);
    setGlobalError(null);
  };

  const handleLogout = () => {
    clearAuthSession();
    setAuthUser(null);
    setAccounts([]);
    setSelectedAccountId(null);
    setAccountDetails(null);
    setTransactions([]);
    setGlobalError(null);
  };

  const handleSelectAccount = async (newId) => {
    setSelectedAccountId(newId);
    await loadAccountWorkspace(newId);
  };

  const handleTransactionSuccess = async (affectedAccountId) => {
    const idToLoad = affectedAccountId || selectedAccountId;
    setSelectedAccountId(idToLoad);
    await loadAccountWorkspace(idToLoad);
  };

  if (!authUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const isTeller = authUser.role === 'TELLER';

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        authUser={authUser}
        onLogout={handleLogout}
      />

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div className="topbar-title-group">
              <span className="topbar-label">
                {isTeller ? 'Client Account' : 'My Account'}
              </span>
              {isTeller ? (
                accounts.length > 0 ? (
                  <select
                    aria-label="Select client bank account"
                    className="topbar-account-select"
                    value={selectedAccountId || ''}
                    onChange={(e) => handleSelectAccount(Number(e.target.value))}
                  >
                    {accounts.map((acc) => (
                      <option key={acc.accountId} value={acc.accountId}>
                        {acc.accountHolder} ({acc.accountNumber})
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="topbar-empty">No accounts loaded</span>
                )
              ) : accountDetails ? (
                <span className="mono-chip">
                  {accountDetails.accountHolder} ({accountDetails.accountNumber})
                </span>
              ) : null}
            </div>
          </div>

          <div className="topbar-right">
            {accountDetails && (
              <div className="topbar-balance">
                <span className="topbar-balance-label">Ledger Balance</span>
                <strong className="topbar-balance-value tabular-nums">
                  {formatCurrency(accountDetails.balance)}
                </strong>
              </div>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleLogout}
              title="Sign out"
            >
              <LogOut size={15} />
              Sign Out
            </button>
          </div>
        </header>

        <main className="app-content">
          <NotificationBanner
            notification={globalError}
            onDismiss={() => setGlobalError(null)}
          />

          <Routes>
            <Route
              path="/"
              element={
                <DashboardPage
                  authUser={authUser}
                  accountDetails={accountDetails}
                  transactions={transactions}
                  loading={loading}
                  onRefresh={() => loadAccountWorkspace(selectedAccountId)}
                />
              }
            />
            <Route
              path="/deposit"
              element={
                <DepositPage
                  authUser={authUser}
                  accounts={accounts}
                  selectedAccountId={selectedAccountId}
                  onSelectAccount={handleSelectAccount}
                  onTransactionSuccess={handleTransactionSuccess}
                />
              }
            />
            <Route
              path="/withdraw"
              element={
                <WithdrawPage
                  authUser={authUser}
                  accounts={accounts}
                  selectedAccountId={selectedAccountId}
                  onSelectAccount={handleSelectAccount}
                  onTransactionSuccess={handleTransactionSuccess}
                />
              }
            />
            <Route
              path="/balance"
              element={
                <BalanceEnquiryPage
                  authUser={authUser}
                  accounts={accounts}
                  selectedAccountId={selectedAccountId}
                  onSelectAccount={handleSelectAccount}
                />
              }
            />
            <Route
              path="/transactions"
              element={
                <TransactionHistoryPage
                  authUser={authUser}
                  accounts={accounts}
                  selectedAccountId={selectedAccountId}
                  onSelectAccount={handleSelectAccount}
                />
              }
            />
            <Route
              path="/account"
              element={
                <AccountInfoPage
                  accountDetails={accountDetails}
                  loading={loading}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
