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

// Production backend URL — update this if your backend URL changes
const BASE_URL = 'https://todo-mern-ag-2.onrender.com/api';

const api = axios.create({
  baseURL: BASE_URL,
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
