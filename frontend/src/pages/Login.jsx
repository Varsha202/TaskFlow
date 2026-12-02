import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login({ onLoginSuccess }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      onLoginSuccess?.(user);
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="brand-logo" style={{ width: '42px', height: '42px', fontSize: '18px' }}>
            TF
          </div>
          <div>
            <span className="brand-name" style={{ fontSize: '22px' }}>TaskFlow</span>
            <span className="brand-subtitle">Team & Individual Task Manager</span>
          </div>
        </div>

        <h2 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: 700 }}>Sign in to your workspace</h2>
        <p style={{ margin: '0 0 20px', fontSize: '13px', color: 'var(--text-muted)' }}>
          Enter your credentials to access your role dashboard.
        </p>

        {error && <div className="alert-banner error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div>
            <label htmlFor="login-email" className="form-label">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@taskflow.local"
              autoComplete="email"
              disabled={submitting}
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="form-label">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={submitting}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '10px 16px', marginTop: '4px' }}
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-box">
          <p className="demo-box-title">Development Demo Accounts</p>
          <div><strong>Team Lead:</strong> lead@taskflow.local / LeadPassword123!</div>
          <div><strong>Team Member:</strong> alice@taskflow.local / MemberPassword123!</div>
        </div>
      </div>
    </div>
  );
}
