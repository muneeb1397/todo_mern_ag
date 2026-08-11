// ============================================================
// src/App.jsx — Root Application Component & Router
// ============================================================
//
// WHAT IS REACT ROUTER?
//   React Router is a library that manages navigation in a SPA.
//   Instead of loading a new HTML page on each navigation,
//   it renders different COMPONENTS based on the URL path.
//
//   URL: /login    → renders <LoginPage>
//   URL: /register → renders <RegisterPage>
//   URL: /         → renders <DashboardPage> (if logged in)
//
// KEY REACT ROUTER COMPONENTS:
//   <Routes>   — Container for all <Route> definitions
//   <Route>    — Maps a URL path to a component
//   <Navigate> — Programmatically redirects to another route
// ============================================================

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';

// Page components
import LoginPage     from './pages/LoginPage.jsx';
import RegisterPage  from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';

// PrivateRoute wraps protected pages — redirects to /login if not authed
import PrivateRoute from './components/PrivateRoute.jsx';

// Loading spinner shown while checking auth status
import Loader from './components/Loader.jsx';

// ============================================================
// App Component
// ============================================================
const App = () => {
  // Get auth state from context
  const { loading } = useAuth();

  // While checking if user is logged in (on initial page load),
  // show a full-screen loader instead of flashing an empty page.
  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    // Routes renders the FIRST matching <Route>
    <Routes>
      {/* Public routes — anyone can access these */}
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected route — wraps DashboardPage in PrivateRoute */}
      {/* If not logged in, PrivateRoute redirects to /login */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        }
      />

      {/* Catch-all: redirect any unknown URL to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
