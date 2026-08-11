// ============================================================
// src/context/AuthContext.jsx — Global Authentication State
// ============================================================
//
// WHAT IS REACT CONTEXT?
//   React Context is a way to share state across your ENTIRE
//   component tree WITHOUT manually passing props at every level.
//
//   Without Context (prop drilling — messy):
//     App → Layout → Navbar → UserAvatar  (user prop passed 4 levels deep!)
//
//   With Context (clean):
//     Any component can call useContext(AuthContext) to get 'user' directly.
//
// THE THREE STEPS TO USING CONTEXT:
//   1. CREATE:  const AuthContext = createContext(null)
//   2. PROVIDE: Wrap your app with <AuthContext.Provider value={...}>
//   3. CONSUME: In any child, call useContext(AuthContext)
//
// WHAT DOES AuthContext MANAGE?
//   - user:       The currently logged-in user (or null)
//   - loading:    Whether we're checking if user is logged in
//   - login():    Function to log in
//   - register(): Function to register
//   - logout():   Function to log out
// ============================================================

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

// ============================================================
// STEP 1: Create the Context
// ============================================================
// createContext(defaultValue) — the defaultValue is used when a
// component calls useContext() WITHOUT a Provider above it.
// We pass null as the default and handle that case in our custom hook.
const AuthContext = createContext(null);

// ============================================================
// STEP 2: Create the Provider Component
// ============================================================
// AuthProvider is a WRAPPER component that:
// - Holds the actual state
// - Provides that state to all children via Context
//
// 'children' is a special React prop that represents all
// child elements nested inside <AuthProvider>...</AuthProvider>
export const AuthProvider = ({ children }) => {
  // useState hook:
  // - The first value is the current state
  // - The second value is the setter function
  // - The argument is the initial value
  const [user, setUser] = useState(null);       // null = not logged in
  const [loading, setLoading] = useState(true); // true = checking auth status

  // ============================================================
  // Check if user is already logged in on page load
  // ============================================================
  // useEffect runs AFTER the component renders.
  // The empty array [] means it only runs ONCE (on mount).
  // This is like componentDidMount in class components.
  //
  // WHY do this? When a user refreshes the page, React state is
  // cleared. But their JWT cookie still exists. So we call /api/auth/me
  // to check if the cookie is valid and restore their session.
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await api.get('/auth/me');
        setUser(res.data.user);
      } catch {
        // If /me fails (no cookie or expired token), user is not logged in
        setUser(null);
      } finally {
        // Always turn off the loading state when done (success or error)
        setLoading(false);
      }
    };

    checkAuth();
  }, []); // Empty dependency array = run once on mount

  // ============================================================
  // login function
  // ============================================================
  // useCallback prevents this function from being recreated on every render.
  // The second argument is the dependency array — it only changes if deps change.
  const login = useCallback(async (email, password) => {
    // The API call sets an HTTP-only cookie (the JWT) on success
    const res = await api.post('/auth/login', { email, password });
    setUser(res.data.user); // Update the user state
    toast.success(`Welcome back, ${res.data.user.name}! 👋`);
    return res.data;
  }, []);

  // ============================================================
  // register function
  // ============================================================
  const register = useCallback(async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    setUser(res.data.user);
    toast.success(`Account created! Welcome, ${res.data.user.name}! 🎉`);
    return res.data;
  }, []);

  // ============================================================
  // logout function
  // ============================================================
  const logout = useCallback(async () => {
    await api.post('/auth/logout'); // Asks server to clear the cookie
    setUser(null);                  // Clear user from React state
    toast.success('Logged out successfully');
  }, []);

  // The 'value' object is what all consumers of AuthContext will receive
  const value = { user, loading, login, register, logout };

  return (
    // AuthContext.Provider makes 'value' available to all child components
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// ============================================================
// Custom Hook: useAuth
// ============================================================
// Instead of writing useContext(AuthContext) in every component,
// we create a custom hook that does it for us AND validates
// that it's being used inside an AuthProvider.
//
// Custom hooks are just regular functions that call React hooks.
// By convention, they start with 'use'.
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>');
  }
  return context;
};
