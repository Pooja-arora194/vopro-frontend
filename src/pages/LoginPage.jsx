import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  X,
  ShieldCheck
} from 'lucide-react';
import api from '../services/api';
import '../styles/LoginPage.css';

const CustomerLoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [requires2FA, setRequires2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');

  // Forgot password modal state
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState(null);
  const [demoResetUrl, setDemoResetUrl] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await login(email, password, requires2FA ? twoFactorCode : '');
      if (data?.requires2FA) {
        setRequires2FA(true);
        setLoading(false);
        return;
      }
      navigate('/dashboard');
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Invalid account credentials. Please verify your email and password.');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotMsg(null);
    setDemoResetUrl(null);

    try {
      const res = await api.post('/auth/forgot-password', { email: forgotEmail });
      setForgotMsg(res.data.message || 'Password recovery instructions have been sent.');
      if (res.data.demoResetUrl) {
        setDemoResetUrl(res.data.demoResetUrl);
      }
    } catch (err) {
      setForgotMsg(err.response?.data?.message || 'An error occurred while requesting password recovery.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="login-viewport">
      {/* Background Ambient Glows */}
      <div className="login-ambient-orb-1" />
      <div className="login-ambient-orb-2" />

      <div className="login-wrapper">
        {/* Single Integrated Glassmorphic Login Card */}
        <div className="login-card">
          {/* Logo and Name combined inside the Card */}
          <div className="login-card-header">
            <img
              src="/vopro-logo.webp"
              alt="VoPro Solutions"
              className="login-card-logo"
            />
            <h1 className="login-main-title">
              VoPro <span>Customer Portal</span>
            </h1>
            <p className="login-main-subtitle">
              Secure business account access, documents, invoices & encrypted file exchange
            </p>
          </div>

          {error && (
            <div className="login-error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="login-form-group">
              <label className="login-form-label">Email Address</label>
              <div className="login-input-wrapper">
                <Mail size={18} className="login-input-icon" />
                <input
                  type="email"
                  className="form-input login-input-padded"
                  required
                  placeholder="john.davis@apexlogistics.co.uk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="login-form-group">
              <label className="login-form-label">Password</label>
              <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input login-input-padded"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="login-pwd-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {requires2FA && (
              <div className="login-form-group">
                <label className="login-form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={14} color="#6D2CF9" />
                  <span>Two-Factor Security Code *</span>
                </label>
                <div className="login-input-wrapper">
                  <ShieldCheck size={18} className="login-input-icon" />
                  <input
                    type="text"
                    className="form-input login-input-padded"
                    required
                    placeholder="e.g. VOPRO-XXXXXXXX"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="login-helpers-row">
              <label className="login-remember-container">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember this workstation</span>
              </label>

              <button
                type="button"
                onClick={() => setShowForgot(true)}
                className="login-forgot-btn"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="btn btn-primary login-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spin-icon" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Customer Portal</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Security & System Info Footer */}
        <div className="login-footer-security">
          <div>VoPro Solutions Ltd • 256-Bit SSL Encrypted Customer Console</div>
        </div>
      </div>

      {/* Clean Forgot Password Modal */}
      {showForgot && (
        <div className="modal-overlay" onClick={() => setShowForgot(false)}>
          <div className="modal-content" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Reset Account Password</h3>
              <button onClick={() => setShowForgot(false)} className="modal-close-btn" aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleForgotSubmit}>
              <div className="modal-body">
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Enter your registered account email to generate a secure recovery token.
                </p>

                {forgotMsg && (
                  <div style={{ background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#60A5FA', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.8125rem' }}>
                    {forgotMsg}
                  </div>
                )}

                {demoResetUrl && (
                  <div style={{ background: '#140924', border: '1px solid rgba(109, 44, 249, 0.3)', borderRadius: '10px', padding: '12px 14px', marginBottom: '16px', fontSize: '0.8125rem' }}>
                    <strong style={{ color: '#C4B5FD' }}>Direct Reset Link:</strong><br />
                    <a href={demoResetUrl} style={{ color: '#FF6633', wordBreak: 'break-all', textDecoration: 'underline' }}>
                      {demoResetUrl}
                    </a>
                  </div>
                )}

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    required
                    placeholder="john.davis@apexlogistics.co.uk"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForgot(false)}>
                  Close
                </button>
                <button type="submit" className="btn btn-primary" disabled={forgotLoading}>
                  {forgotLoading ? 'Processing...' : 'Send Recovery Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerLoginPage;
