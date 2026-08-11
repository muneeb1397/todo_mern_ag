// ============================================================
// src/components/Loader.jsx — Loading Spinner Component
// ============================================================

import React from 'react';

// ------ Styles ------
const styles = {
  fullScreen: {
    position: 'fixed',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg-primary)',
    zIndex: 9999,
    flexDirection: 'column',
    gap: 'var(--space-4)',
  },
  inline: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--space-8)',
  },
  spinner: {
    width: '2.5rem',
    height: '2.5rem',
    border: '3px solid var(--border)',
    borderTopColor: 'var(--primary)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  logoText: {
    fontSize: 'var(--text-2xl)',
    fontWeight: 800,
    background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
};

// ============================================================
// Loader Component
// ============================================================
// Props:
//   fullScreen (boolean) — If true, covers the whole viewport
//   size       (string)  — 'sm' | 'md' | 'lg' (default: 'md')
const Loader = ({ fullScreen = false, size = 'md' }) => {
  const spinnerSize = { sm: '1.25rem', md: '2.5rem', lg: '4rem' }[size];

  const spinnerStyle = {
    ...styles.spinner,
    width: spinnerSize,
    height: spinnerSize,
  };

  if (fullScreen) {
    return (
      <div style={styles.fullScreen}>
        <div style={styles.logoText}>TaskFlow</div>
        <div style={spinnerStyle} />
      </div>
    );
  }

  return (
    <div style={styles.inline}>
      <div style={spinnerStyle} />
    </div>
  );
};

export default Loader;
