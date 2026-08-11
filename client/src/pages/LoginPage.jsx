// ============================================================
// src/pages/LoginPage.jsx — User Login Page
// ============================================================
//
// This is a "Page" component — it represents a full screen/route.
// Pages are larger components that compose smaller components together.
//
// WHAT HAPPENS ON LOGIN?
//   1. User fills in email + password
//   2. User submits the form
//   3. We call login() from AuthContext
//   4. AuthContext calls POST /api/auth/login
//   5. Backend verifies credentials, sets HTTP-only cookie
//   6. AuthContext updates 'user' state
//   7. React Router re-renders → PrivateRoute now passes → DashboardPage shows
//
// useNavigate() HOOK:
//   Gives us a 'navigate' function to programmatically change routes.
//   navigate('/') → goes to home page
//   navigate(-1)  → goes back in browser history
// ============================================================

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { FiMail, FiLock, FiEye, FiEyeOff, FiCheckSquare } from 'react-icons/fi';

// Shared auth page styles
const pageStyles = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--space-6)',
    background: 'var(--bg-primary)',
    position: 'relative',
    overflow: 'hidden',
  },
  // Background decorative blobs (glassmorphism aesthetic)
  blob1: {
    position: 'absolute',
    width: '400px',
    height: '400px',
    background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
    top: '-100px',
    right: '-100px',
    borderRadius: '50%',
    filter: 'blur(40px)',
    pointerEvents: 'none',
  },
  blob2: {
    position: 'absolute',
    width: '300px',
    height: '300px',
    background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)',
    bottom: '-50px',
    left: '-50px',
    borderRadius: '50%',
    filter: 'blur(40px)',
    pointerEvents: 'none',
  },
  card: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: 'var(--space-10)',
    width: '100%',
    maxWidth: '440px',
    boxShadow: 'var(--shadow-lg)',
    position: 'relative',
    zIndex: 1,
    animation: 'fadeIn 0.4s ease',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-2)',
    fontSize: 'var(--text-2xl)',
    fontWeight: 800,
    background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: 'var(--space-2)',
  },
  subtitle: {
    textAlign: 'center',
    color: 'var(--text-secondary)',
    fontSize: 'var(--text-sm)',
    marginBottom: 'var(--space-8)',
  },
  heading: {
    fontSize: 'var(--text-2xl)',
    fontWeight: 700,
    color: 'var(--text-primary)',
    textAlign: 'center',
    marginBottom: 'var(--space-1)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-4)',
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    color: 'var(--text-secondary)',
    marginBottom: 'var(--space-2)',
  },
  inputWrapper: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 'var(--space-4)',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    padding: 'var(--space-3) var(--space-4) var(--space-3) 2.75rem',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: 'var(--text-sm)',
    outline: 'none',
    transition: 'all var(--transition-fast)',
    fontFamily: 'inherit',
  },
  eyeBtn: {
    position: 'absolute',
    right: 'var(--space-3)',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    padding: 'var(--space-1)',
    display: 'flex',
    alignItems: 'center',
  },
  submitBtn: {
    width: '100%',
    padding: 'var(--space-4)',
    background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    marginTop: 'var(--space-2)',
    boxShadow: '0 4px 20px var(--primary-glow)',
    fontFamily: 'inherit',
  },
  errorBox: {
    background: 'var(--danger-light)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-3) var(--space-4)',
    color: 'var(--danger)',
    fontSize: 'var(--text-sm)',
  },
  footer: {
    textAlign: 'center',
    fontSize: 'var(--text-sm)',
    color: 'var(--text-secondary)',
    marginTop: 'var(--space-6)',
    paddingTop: 'var(--space-6)',
    borderTop: '1px solid var(--border)',
  },
  link: {
    color: 'var(--primary-light)',
    fontWeight: 600,
    textDecoration: 'none',
  },
};

// ============================================================
// LoginPage Component
// ============================================================
const LoginPage = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If already logged in, redirect to home
  if (user) {
    navigate('/', { replace: true });
    return null;
  }

  // Where to go after login (could be a protected page they tried to visit)
  const from = location.state?.from?.pathname || '/';

  // Form state
  const [formData, setFormData]     = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(''); // Clear error when user starts typing again
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please enter both email and password');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(formData.email, formData.password);
      // Navigate to the page they were trying to access (or home)
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyles.wrapper}>
      {/* Decorative background blobs */}
      <div style={pageStyles.blob1} />
      <div style={pageStyles.blob2} />

      <div style={pageStyles.card}>
        {/* Logo */}
        <div style={pageStyles.logo}>
          <FiCheckSquare style={{ WebkitTextFillColor: 'var(--primary)', color: 'var(--primary)' }} />
          TaskFlow
        </div>

        <h1 style={pageStyles.heading}>Welcome back</h1>
        <p style={pageStyles.subtitle}>Sign in to continue to your workspace</p>

        {/* Error Message */}
        {error && <div style={pageStyles.errorBox}>⚠️ {error}</div>}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={pageStyles.form} noValidate>
          {/* Email Field */}
          <div>
            <label style={pageStyles.label} htmlFor="login-email">
              Email Address
            </label>
            <div style={pageStyles.inputWrapper}>
              <FiMail style={pageStyles.inputIcon} size={16} />
              <input
                id="login-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                style={pageStyles.input}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label style={pageStyles.label} htmlFor="login-password">
              Password
            </label>
            <div style={pageStyles.inputWrapper}>
              <FiLock style={pageStyles.inputIcon} size={16} />
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                style={pageStyles.input}
                autoComplete="current-password"
                required
              />
              {/* Show/hide password toggle */}
              <button
                type="button"
                style={pageStyles.eyeBtn}
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            id="login-submit-btn"
            style={{
              ...pageStyles.submitBtn,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
            disabled={loading}
          >
            {loading ? '⏳ Signing in...' : '→ Sign In'}
          </button>
        </form>

        {/* Footer Link */}
        <div style={pageStyles.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={pageStyles.link}>
            Create one free →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
