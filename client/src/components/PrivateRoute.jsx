// ============================================================
// src/components/PrivateRoute.jsx — Auth Guard Component
// ============================================================
//
// WHAT IS A PRIVATE/PROTECTED ROUTE?
//   A route that can ONLY be accessed by authenticated users.
//   If a non-logged-in user tries to visit /dashboard, they get
//   redirected to /login instead.
//
// HOW IT WORKS:
//   1. Check if 'user' exists in AuthContext
//   2. If YES → render the child components (the actual page)
//   3. If NO  → redirect to /login
//
// USAGE in App.jsx:
//   <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
// ============================================================

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// 'children' prop is whatever's nested inside <PrivateRoute>...</PrivateRoute>
const PrivateRoute = ({ children }) => {
  const { user } = useAuth();

  // useLocation() gives us the current URL location object.
  // We save it to pass as 'state' to the redirect, so after
  // the user logs in, we can send them back to where they were.
  const location = useLocation();

  if (!user) {
    // <Navigate> is like a redirect.
    // 'to' — where to redirect
    // 'state' — extra data passed with the redirect (we store where they came from)
    // 'replace' — replaces the current history entry (no "back" to the protected page)
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // User is authenticated — render the protected page
  return children;
};

export default PrivateRoute;
