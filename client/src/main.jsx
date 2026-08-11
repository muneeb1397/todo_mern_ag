// ============================================================
// src/main.jsx — React Application Entry Point
// ============================================================
//
// WHAT IS JSX?
//   JSX is a syntax extension for JavaScript that looks like HTML.
//   Vite compiles JSX → regular JavaScript before the browser sees it.
//   <div className="app" /> compiles to React.createElement('div', { className: 'app' })
//
// HOW DOES REACT MOUNT TO THE DOM?
//   React renders a component tree into a real DOM node.
//   The <div id="root"> in index.html is where React "mounts".
//   After mounting, React controls all UI updates inside that div.
//
// WHAT IS StrictMode?
//   React.StrictMode is a development-only wrapper that:
//   - Detects potential problems (deprecated APIs, side effects)
//   - Intentionally double-invokes functions to expose issues
//   - Has NO effect in production builds
//
// WHAT IS BrowserRouter?
//   React Router's BrowserRouter wraps the app and gives it
//   access to the browser's URL. It uses the HTML5 History API
//   (pushState) to update the URL without page reloads.
// ============================================================

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast'; // Global notification toasts

import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx'; // Auth state manager
import { TodoProvider } from './context/TodoContext.jsx'; // Todo state manager
import './index.css'; // Global styles (imported once here, available everywhere)

// document.getElementById('root') — finds the <div id="root"> in index.html
// createRoot() — creates a React root to render into (React 18 concurrent API)
const root = createRoot(document.getElementById('root'));

// root.render() — renders the React component tree into the DOM node
root.render(
  <StrictMode>
    {/*
      BrowserRouter provides URL context.
      Must wrap everything that uses React Router hooks like useNavigate().
    */}
    <BrowserRouter>
      {/*
        AuthProvider stores the current user's login state globally.
        Any component can access auth state via useContext(AuthContext).
      */}
      <AuthProvider>
        {/*
          TodoProvider stores all todos and CRUD functions globally.
          Wraps inside AuthProvider because todos depend on auth state.
        */}
        <TodoProvider>
          <App />

          {/*
            Toaster renders a floating notification container.
            We can trigger toasts from anywhere with: toast.success('Done!')
          */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#1a1a2e',
                color: '#f1f5f9',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '0.75rem',
                fontFamily: 'Inter, sans-serif',
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </TodoProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
