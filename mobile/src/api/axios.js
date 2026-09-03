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

// DEFAULT BASE URL:
// - In production: update to your deployed backend (e.g., https://your-app.onrender.com/api)
// - On Android Emulator: http://10.0.2.2:5000/api
// - On iOS Simulator / Web: http://localhost:5000/api
const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api'; // Android Emulator maps localhost to 10.0.2.2
  }
  return 'http://localhost:5000/api';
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
        // Also send in Cookie header for cookie-parser compatibility
        config.headers.Cookie = `token=${token}`;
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
