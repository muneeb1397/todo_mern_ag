// ============================================================
// vite.config.js — Vite Build Tool Configuration
// ============================================================
//
// WHAT IS VITE?
//   Vite (French for "quick") is a modern build tool and
//   development server for frontend applications.
//   It replaces older tools like Webpack/Create React App.
//
//   Key advantages:
//   - Near-instant dev server start (uses native ES modules)
//   - Hot Module Replacement (HMR): changes appear instantly in browser
//   - Extremely fast production builds
//
// WHAT IS THE PROXY SETTING?
//   During development:
//   - React frontend runs on: http://localhost:5173
//   - Express backend runs on: http://localhost:5000
//
//   Without a proxy, frontend API calls like:
//     axios.get('/api/todos')
//   Would go to http://localhost:5173/api/todos (wrong!)
//
//   WITH the proxy configured below:
//     axios.get('/api/todos')
//   Gets rewritten to: http://localhost:5000/api/todos (correct!)
//
//   This ALSO solves cookie issues — since both appear to be on
//   the same origin (5173), cookies are sent correctly.
// ============================================================

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()], // Enable React-specific features (JSX transform, HMR)

  server: {
    port: 5173, // The port Vite's dev server listens on

    proxy: {
      // Any request starting with '/api' will be forwarded to the backend
      '/api': {
        target: 'http://localhost:5000', // Where to forward the request
        changeOrigin: true,              // Changes the 'Host' header to match target
        // 'secure: false' would be needed if the target uses a self-signed HTTPS cert
      },
    },
  },
});
