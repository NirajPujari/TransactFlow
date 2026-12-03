import { useState } from 'react';
import { Landmark, User, Shield, LogIn, UserPlus } from 'lucide-react';
import NotificationBanner from '../components/NotificationBanner';
import { loginWithBasicAuth, signupClient, getErrorMessage } from '../services/api';

const DEMO_USERS = {
  CLIENT: [
    { username: 'niraj', label: 'Niraj Pujari (TF100001)' },
    { username: 'aarav', label: 'Aarav Sharma (TF100002)' },
    { username: 'priya', label: 'Priya Nair (TF100003)' },
  ],
  TELLER: [
    { username: 'teller1', label: 'Rohan Mehta (Senior Teller)' },
    { username: 'teller2', label: 'Ananya Rao (Branch Teller)' },
  ],
};

export default function LoginPage({ onLoginSuccess }) {
  const [selectedPov, setSelectedPov] = useState('CLIENT');
  const [authMode, setAuthMode] = useState('LOGIN'); // 'LOGIN' | 'SIGNUP' (CLIENT only)
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [initialDeposit, setInitialDeposit] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorNotification, setErrorNotification] = useState(null);

  const isTeller = selectedPov === 'TELLER';
  const isSignup = !isTeller && authMode === 'SIGNUP';

  const handlePovChange = (pov) => {
    setSelectedPov(pov);
    if (pov === 'TELLER') {
      setAuthMode('LOGIN');
    }
    setErrorNotification(null);
    setFullName('');
    setUsername('');
    setPassword('');
    setInitialDeposit('');
  };

  const handleModeChange = (mode) => {
    setAuthMode(mode);
    setErrorNotification(null);
    setFullName('');
    setUsername('');
    setPassword('');
    setInitialDeposit('');
  };

  const handleFillDemo = (demoUsername) => {
    setUsername(demoUsername);
    setPassword(isTeller ? 'teller123' : 'client123');
    setErrorNotification(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorNotification(null);

    if (isSignup) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        setErrorNotification({
          type: 'error',
          message: 'Please enter your full name (at least 2 characters).',
        });
        return;
      }
      if (!username.trim() || username.trim().length < 3) {
        setErrorNotification({
          type: 'error',
          message: 'User ID must be at least 3 characters.',
        });
        return;
      }
      if (!password || password.length < 6) {
        setErrorNotification({
          type: 'error',
          message: 'Password must be at least 6 characters.',
        });
        return;
      }
      if (initialDeposit !== '' && (Number.isNaN(Number(initialDeposit)) || Number(initialDeposit) < 0)) {
        setErrorNotification({
          type: 'error',
          message: 'Initial deposit cannot be negative.',
        });
        return;
      }

      setIsSubmitting(true);
      try {
        const user = await signupClient({
          fullName,
          username,
          password,
          initialDeposit,
        });
        onLoginSuccess(user);
      } catch (error) {
        setErrorNotification({
          type: 'error',
          message: getErrorMessage(error, 'Failed to create client account.'),
        });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!username.trim() || !password) {
      setErrorNotification({
        type: 'error',
        message: 'Please enter both your User ID and Password.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await loginWithBasicAuth(username.trim(), password, selectedPov);
      onLoginSuccess(user);
    } catch (error) {
      setErrorNotification({
        type: 'error',
        message: getErrorMessage(error, 'Authentication failed. Please check your credentials.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="brand-mark">
            <Landmark size={22} />
          </div>
          <div>
            <h1 className="login-title">TransactFlow</h1>
            <p className="login-subtitle">Secure Banking &amp; Transaction Console</p>
          </div>
        </div>

        <div className="pov-tabs" role="tablist" aria-label="Select login portal">
          <button
            type="button"
            role="tab"
            aria-selected={!isTeller}
            className={`pov-tab ${!isTeller ? 'pov-tab-active' : ''}`}
            onClick={() => handlePovChange('CLIENT')}
          >
            <User size={16} />
            Client Portal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isTeller}
            className={`pov-tab ${isTeller ? 'pov-tab-active' : ''}`}
            onClick={() => handlePovChange('TELLER')}
          >
            <Shield size={16} />
            Bank Teller Portal
          </button>
        </div>

        {!isTeller ? (
          <div className="auth-mode-switch">
            <button
              type="button"
              className={`mode-link-btn ${authMode === 'LOGIN' ? 'mode-link-active' : ''}`}
              onClick={() => handleModeChange('LOGIN')}
            >
              Sign In
            </button>
            <span className="mode-divider">&middot;</span>
            <button
              type="button"
              className={`mode-link-btn ${authMode === 'SIGNUP' ? 'mode-link-active' : ''}`}
              onClick={() => handleModeChange('SIGNUP')}
            >
              Create Client Account
            </button>
          </div>
        ) : (
          <p className="pov-description">
            Branch teller access: inspect all client accounts and process deposits or withdrawals. Teller accounts are provisioned by administrators.
          </p>
        )}

        <NotificationBanner
          notification={errorNotification}
          onDismiss={() => setErrorNotification(null)}
        />

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          {isSignup && (
            <div className="form-group">
              <label htmlFor="signup-fullname">Full Name</label>
              <input
                id="signup-fullname"
                type="text"
                placeholder="e.g., Maya Kulkarni"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="form-control"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="login-username">
              {isTeller ? 'Teller ID' : 'Client User ID'}
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              placeholder={isTeller ? 'e.g., teller1' : 'e.g., niraj'}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              placeholder={isSignup ? 'Minimum 6 characters' : 'Enter your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-control"
              required
            />
          </div>

          {isSignup && (
            <div className="form-group">
              <label htmlFor="signup-deposit">
                Initial Deposit (USD) <span className="optional-tag">(Optional)</span>
              </label>
              <input
                id="signup-deposit"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={initialDeposit}
                onChange={(e) => setInitialDeposit(e.target.value)}
                className="form-control tabular-nums"
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg login-submit-btn"
            disabled={isSubmitting}
          >
            {isSignup ? <UserPlus size={18} /> : <LogIn size={18} />}
            {isSubmitting
              ? isSignup
                ? 'Creating Account...'
                : 'Verifying Credentials...'
              : isSignup
              ? 'Create Client Account'
              : `Sign In to ${isTeller ? 'Teller Console' : 'Client Portal'}`}
          </button>
        </form>

        {!isSignup && (
          <div className="demo-credentials-box">
            <span className="demo-title">
              Demo {isTeller ? 'Teller' : 'Client'} Credentials (click to autofill):
            </span>
            <div className="demo-chip-list">
              {DEMO_USERS[selectedPov].map((item) => (
                <button
                  key={item.username}
                  type="button"
                  className="amount-chip"
                  onClick={() => handleFillDemo(item.username)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
