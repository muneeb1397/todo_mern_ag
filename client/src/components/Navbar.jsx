// ============================================================
// src/components/Navbar.jsx — Top Navigation Bar
// ============================================================
//
// The Navbar is a UI component that:
// - Shows the app logo/name
// - Displays the logged-in user's name
// - Has a dark/light mode toggle
// - Has a logout button
//
// It's a "presentational + smart" component:
// - It displays data (user name)
// - It calls functions (logout)
// - It manages local state (dark mode toggle)
//
// WHAT IS localStorage?
//   localStorage is a browser API that persists key-value pairs
//   even after the browser is closed. We use it to remember the
//   user's theme preference.
// ============================================================

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { FiSun, FiMoon, FiLogOut, FiCheckSquare } from 'react-icons/fi';

// ============================================================
// Inline styles — we use JS objects for component-scoped styles
// ============================================================
const styles = {
  nav: {
    position: 'sticky',           // Stays at top while scrolling
    top: 0,
    zIndex: 100,                  // Above other content
    backdropFilter: 'blur(12px)', // Frosted glass effect
    WebkitBackdropFilter: 'blur(12px)',
    background: 'rgba(15, 15, 26, 0.8)',
    borderBottom: '1px solid var(--border)',
    padding: '0 var(--space-6)',
    height: '4rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    transition: 'background var(--transition-base)',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    fontSize: 'var(--text-xl)',
    fontWeight: 800,
    background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    cursor: 'default',
    userSelect: 'none',
  },
  logoIcon: {
    color: 'var(--primary)',
    WebkitTextFillColor: 'var(--primary)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
  },
  greeting: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text-secondary)',
  },
  greetingName: {
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  themeBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '2.25rem',
    height: '2.25rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    background: 'var(--bg-secondary)',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    fontSize: '1rem',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    padding: 'var(--space-2) var(--space-4)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    transition: 'all var(--transition-fast)',
  },
};

const Navbar = () => {
  // Get the logout function and current user from AuthContext
  const { logout, user } = useAuth();

  // Local state for the current theme.
  // We initialize it from localStorage so the preference persists.
  const [isDark, setIsDark] = useState(() => {
    // localStorage.getItem() reads a stored value (or returns null)
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true; // Default to dark mode
  });

  // useEffect to apply the theme to the <html> element whenever it changes
  useEffect(() => {
    // We set data-theme on <html> which our CSS uses to toggle variables
    // [data-theme="light"] { --bg-primary: #f8fafc; ... }
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    // Persist the user's preference
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]); // Re-run this effect whenever 'isDark' changes

  const toggleTheme = () => setIsDark((prev) => !prev);

  const handleLogout = async () => {
    await logout();
  };

  // Get first name for greeting
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    // <nav> is a semantic HTML5 element for navigation
    <nav style={styles.nav}>
      {/* Logo */}
      <div style={styles.logo}>
        <FiCheckSquare style={styles.logoIcon} />
        TaskFlow
      </div>

      {/* Right side: greeting + buttons */}
      <div style={styles.right}>
        {/* Greeting (hidden on mobile) */}
        <span style={styles.greeting} className="hide-mobile">
          Hey, <span style={styles.greetingName}>{firstName}</span>
        </span>

        {/* Dark/Light Mode Toggle Button */}
        <button
          style={styles.themeBtn}
          onClick={toggleTheme}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle theme"
        >
          {/* Conditionally render sun or moon icon */}
          {isDark ? <FiSun /> : <FiMoon />}
        </button>

        {/* Logout Button */}
        <button
          style={styles.logoutBtn}
          onClick={handleLogout}
          id="logout-btn"
          aria-label="Log out"
        >
          <FiLogOut />
          <span className="hide-mobile">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
