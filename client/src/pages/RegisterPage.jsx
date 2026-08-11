// ============================================================
// src/pages/RegisterPage.jsx — User Registration Page
// ============================================================
//
// Very similar to LoginPage but with an extra 'name' field
// and 'confirm password' validation.
//
// KEY CONCEPT — CLIENT-SIDE vs SERVER-SIDE VALIDATION:
//   We validate on BOTH sides:
//   - Client-side: instant feedback to the user (better UX)
//   - Server-side: actual security enforcement (cannot be bypassed)
//   Never rely on client-side validation alone for security!
// ============================================================

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiCheckSquare } from 'react-icons/fi';

// Reuse the same page styles from LoginPage pattern
const styles = {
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
  blob1: {
    position: 'absolute',
    width: '500px',
    height: '500px',
    background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
    top: '-150px',
    left: '-150px',
    borderRadius: '50%',
    filter: 'blur(40px)',
    pointerEvents: 'none',
  },
  blob2: {
    position: 'absolute',
    width: '400px',
    height: '400px',
    background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)',
    bottom: '-100px',
    right: '-100px',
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
  heading: {
    fontSize: 'var(--text-2xl)',
    fontWeight: 700,
    color: 'var(--text-primary)',
    textAlign: 'center',
    marginBottom: 'var(--space-1)',
  },
  subtitle: {
    textAlign: 'center',
    color: 'var(--text-secondary)',
    fontSize: 'var(--text-sm)',
    marginBottom: 'var(--space-6)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-4)',
  },
  label: {
    display: 'block',
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    color: 'var(--text-secondary)',
    marginBottom: 'var(--space-2)',
  },
  inputWrapper: { position: 'relative' },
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
  // Password strength indicator
  strengthBar: {
    height: '4px',
    borderRadius: 'var(--radius-full)',
    marginTop: 'var(--space-2)',
    transition: 'all 0.3s ease',
  },
  strengthLabel: {
    fontSize: 'var(--text-xs)',
    marginTop: '4px',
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
  },
};

// ============================================================
// Password Strength Calculator
// ============================================================
// Returns a score 0-4 and label describing password strength
const getPasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 6)  score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;   // Has uppercase
  if (/\d/.test(password))    score++;   // Has number
  if (/[^A-Za-z0-9]/.test(password)) score++; // Has special char

  const levels = [
    { label: '', color: 'transparent', width: '0%' },
    { label: 'Weak',      color: 'var(--danger)',  width: '25%' },
    { label: 'Fair',      color: 'var(--warning)', width: '50%' },
    { label: 'Good',      color: 'var(--info)',     width: '75%' },
    { label: 'Strong',    color: 'var(--success)',  width: '90%' },
    { label: 'Very Strong', color: 'var(--success)', width: '100%' },
  ];

  return levels[Math.min(score, 5)];
};

// ============================================================
// RegisterPage Component
// ============================================================
const RegisterPage = () => {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    navigate('/', { replace: true });
    return null;
  }

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');

  const strength = getPasswordStrength(formData.password);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (!formData.name.trim()) return setError('Name is required');
    if (!formData.email)       return setError('Email is required');
    if (formData.password.length < 6) return setError('Password must be at least 6 characters');
    if (!/\d/.test(formData.password)) return setError('Password must contain at least one number');
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    setError('');
    try {
      await register(formData.name, formData.email, formData.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logo}>
          <FiCheckSquare style={{ WebkitTextFillColor: 'var(--primary)', color: 'var(--primary)' }} />
          TaskFlow
        </div>

        <h1 style={styles.heading}>Create your account</h1>
        <p style={styles.subtitle}>Free forever — no credit card needed</p>

        {error && <div style={styles.errorBox}>⚠️ {error}</div>}

        <form onSubmit={handleSubmit} style={styles.form} noValidate>
          {/* Name */}
          <div>
            <label style={styles.label} htmlFor="reg-name">Full Name</label>
            <div style={styles.inputWrapper}>
              <FiUser style={styles.inputIcon} size={16} />
              <input
                id="reg-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                style={styles.input}
                autoComplete="name"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label style={styles.label} htmlFor="reg-email">Email Address</label>
            <div style={styles.inputWrapper}>
              <FiMail style={styles.inputIcon} size={16} />
              <input
                id="reg-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                style={styles.input}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={styles.label} htmlFor="reg-password">Password</label>
            <div style={styles.inputWrapper}>
              <FiLock style={styles.inputIcon} size={16} />
              <input
                id="reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="Min. 6 chars, include a number"
                style={styles.input}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                style={styles.eyeBtn}
                onClick={() => setShowPassword((p) => !p)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
            {/* Password Strength Indicator */}
            {formData.password && (
              <div>
                <div style={{
                  ...styles.strengthBar,
                  width: strength.width,
                  background: strength.color,
                  maxWidth: '100%',
                }} />
                <span style={{ ...styles.strengthLabel, color: strength.color }}>
                  {strength.label}
                </span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label style={styles.label} htmlFor="reg-confirm">Confirm Password</label>
            <div style={styles.inputWrapper}>
              <FiLock style={styles.inputIcon} size={16} />
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat your password"
                style={{
                  ...styles.input,
                  borderColor: formData.confirmPassword && formData.confirmPassword !== formData.password
                    ? 'var(--danger)'
                    : 'var(--border)',
                }}
                autoComplete="new-password"
                required
              />
            </div>
            {formData.confirmPassword && formData.password !== formData.confirmPassword && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--danger)', marginTop: '4px', display: 'block' }}>
                Passwords don't match
              </span>
            )}
          </div>

          <button
            type="submit"
            id="register-submit-btn"
            style={{
              ...styles.submitBtn,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
            disabled={loading}
          >
            {loading ? '⏳ Creating account...' : '🚀 Create Account'}
          </button>
        </form>

        <div style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>Sign in →</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
