// ============================================================
// src/api/axios.js — Configured Axios HTTP Client
// ============================================================
//
// WHAT IS AXIOS?
//   Axios is a JavaScript library for making HTTP requests.
//   It's similar to the browser's built-in 'fetch' API, but:
//   - Automatically transforms JSON (no .json() needed)
//   - Has request/response interceptors
//   - Better error handling
//   - Works consistently in browsers AND Node.js
//
// WHY CREATE A CUSTOM AXIOS INSTANCE?
//   Instead of configuring axios every time we use it, we create
//   a pre-configured instance with shared settings:
//   - baseURL: prepended to all request URLs
//   - withCredentials: automatically sends cookies with every request
//
// INTERCEPTORS:
//   Interceptors run before every request is sent (request interceptors)
//   or after every response arrives (response interceptors).
//   They let you add headers, handle errors, refresh tokens, etc.
// ============================================================

import axios from 'axios';

// Create a customized axios instance
const api = axios.create({
  // baseURL: All requests using this instance will be prepended with '/api'
  // Combined with Vite's proxy → forwards to http://localhost:5000/api
   baseURL: import.meta.env.VITE_API_URL || '/api',

  // withCredentials: true tells the browser to include cookies in all requests.
  // This is REQUIRED for our JWT cookie to be sent to the backend.
  // Without this, the browser would block cross-origin cookie sending.
  withCredentials: true,

  // Default headers for all requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================
// Response Interceptor
// ============================================================
// This runs AFTER every response comes back.
// We use it to globally handle authentication errors.
api.interceptors.response.use(
  // SUCCESS handler: if response is 2xx, just pass it through unchanged
  (response) => response,

  // ERROR handler: runs for any non-2xx response
  (error) => {
    // If the server responds with 401 (Unauthorized), the user's
    // session has expired or they're not logged in.
    // We could automatically redirect to /login here,
    // but we'll let the AuthContext handle that for better control.

    // Re-throw the error so individual API calls can still catch it
    return Promise.reject(error);
  }
);

export default api;
