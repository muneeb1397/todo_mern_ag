// ============================================================
// mobile/src/context/AuthContext.js — Global Mobile Auth Context
// ============================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userToken, setUserToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from AsyncStorage on app launch
  useEffect(() => {
    const loadStoredAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('userToken');
        const storedUser = await AsyncStorage.getItem('userData');

        if (storedToken && storedUser) {
          setUserToken(storedToken);
          setUser(JSON.parse(storedUser));
          
          // Verify with backend
          try {
            const res = await api.get('/auth/me');
            setUser(res.data.user);
            await AsyncStorage.setItem('userData', JSON.stringify(res.data.user));
          } catch (e) {
            // Token expired or invalid
            await logout();
          }
        }
      } catch (err) {
        console.error('Failed to load auth session:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStoredAuth();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user: userData, token } = res.data;

      setUser(userData);
      setUserToken(token || 'authenticated-session');

      if (token) {
        await AsyncStorage.setItem('userToken', token);
      } else {
        // Fallback for cookie-based response
        await AsyncStorage.setItem('userToken', 'session-active');
      }
      await AsyncStorage.setItem('userData', JSON.stringify(userData));

      return { success: true, user: userData };
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please check credentials.';
      return { success: false, error: msg };
    }
  };

  // Register handler
  const register = async (name, email, password) => {
    try {
      const res = await api.post('/auth/register', { name, email, password });
      const { user: userData, token } = res.data;

      setUser(userData);
      setUserToken(token || 'authenticated-session');

      if (token) {
        await AsyncStorage.setItem('userToken', token);
      } else {
        await AsyncStorage.setItem('userToken', 'session-active');
      }
      await AsyncStorage.setItem('userData', JSON.stringify(userData));

      return { success: true, user: userData };
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed. Please try again.';
      return { success: false, error: msg };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Ignore API logout error
    } finally {
      setUser(null);
      setUserToken(null);
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userToken,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
