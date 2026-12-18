// ============================================================
// mobile/src/api/axios.js — Configured Axios Client for Mobile
// ============================================================
//
// Native mobile apps use AsyncStorage to store JWT tokens.
// An Axios Request Interceptor attaches the stored JWT token to
// the 'Authorization' header of every outgoing API request.
// ============================================================

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// BASE URL RESOLUTION ORDER:
// 1. EXPO_PUBLIC_API_URL env var (inlined by Metro at build time for EAS builds)
// 2. Hardcoded production URL — update this to your deployed backend
// 3. Android emulator localhost alias
// 4. iOS simulator / web localhost
const PRODUCTION_API_URL = 'https://todo-mern-ag-2.onrender.com/api';

const getBaseUrl = () => {
  // EXPO_PUBLIC_ prefix causes Metro to inline the value at build time
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  // Hardcoded production fallback
  return PRODUCTION_API_URL;
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================
// Request Interceptor: Attach JWT token from AsyncStorage
// ============================================================
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log('Error reading token from AsyncStorage', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Session expired or unauthenticated
      AsyncStorage.removeItem('userToken');
    }
    return Promise.reject(error);
  }
);

export default api;
