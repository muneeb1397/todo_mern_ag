// ============================================================
// server.js — The Application Entry Point
// ============================================================
//
// This is the FIRST file Node.js runs when you start the server.
// It's responsible for:
//   1. Loading environment variables
//   2. Connecting to the database
//   3. Creating the Express app
//   4. Applying global middleware
//   5. Mounting route handlers
//   6. Starting the HTTP server
//
// WHAT IS EXPRESS?
//   Express is a minimal web framework for Node.js.
//   It makes it easy to:
//     - Define routes (URL → function)
//     - Use middleware (functions that process requests)
//     - Handle HTTP requests and responses
//
// WHAT IS NODE.JS?
//   Node.js is a JavaScript runtime built on Chrome's V8 engine.
//   It lets you run JavaScript OUTSIDE the browser, on the server.
//   Unlike browsers, Node.js can read files, connect to databases, etc.
// ============================================================

// ============================================================
// STEP 1: Load Environment Variables
// ============================================================
// dotenv reads the .env file and adds all variables to process.env
// This MUST be called BEFORE importing any other modules that
// use process.env (like db.js which uses process.env.MONGO_URI)
require('dotenv').config();

// ============================================================
// STEP 2: Import Dependencies
// ============================================================
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');

// Internal modules (our own files)
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const todoRoutes = require('./routes/todoRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { apiLimiter } = require('./middleware/rateLimiter');

// ============================================================
// STEP 3: Connect to MongoDB
// ============================================================
// We call this FIRST — if the DB connection fails, the server
// will log an error and exit (process.exit(1) in connectDB)
connectDB();

// ============================================================
// STEP 4: Create the Express Application
// ============================================================
// express() creates an Express application object.
// 'app' is our central object — we attach middleware and routes to it.
const app = express();

// ============================================================
// STEP 5: Apply Global Middleware
// ============================================================
// Middleware runs on EVERY request (unless applied to specific routes).
// Order matters! Middleware runs in the order it's defined.

// ------ Security Headers (helmet) ------
// helmet sets various HTTP response headers to improve security:
//   - X-XSS-Protection: blocks XSS in older browsers
//   - X-Frame-Options: prevents clickjacking (embedding in iframes)
//   - X-Content-Type-Options: prevents MIME type sniffing
//   - Content-Security-Policy: controls what resources can load
//   - Strict-Transport-Security: forces HTTPS
// One line of middleware replaces ~15 manual header configurations!
app.use(helmet({
  // We relax CSP slightly to allow our frontend to work in development
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ------ CORS (Cross-Origin Resource Sharing) ------
// BROWSERS enforce the "Same-Origin Policy" — a web page can only
// make requests to the SAME origin (protocol + domain + port).
// Our frontend (http://localhost:5173) is a DIFFERENT origin from
// our backend (http://localhost:5000), so we'd be blocked without CORS.
//
// cors() adds headers that tell the browser: "This other origin is allowed."
app.use(
  cors({
    // Allow the web frontend origin, plus native mobile apps (which send no Origin).
    // The function form lets us accept requests with no Origin header (native apps)
    // while still restricting browser-based origins in production.
    origin: (origin, callback) => {
      const allowed = process.env.CLIENT_URL || 'http://localhost:5173';
      // Native mobile apps (Expo APK) send no Origin header — always allow them.
      if (!origin) return callback(null, true);
      // Allow any origin when CLIENT_URL is set to wildcard '*'
      if (allowed === '*') return callback(null, true);
      // Allow the configured frontend URL
      if (origin === allowed) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    // Allow credentials (cookies) to be sent with cross-origin requests
    // This is REQUIRED for our JWT cookie to be sent from frontend to backend
    credentials: true,
    // Define which HTTP methods are allowed
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    // Define which request headers the browser is allowed to send
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ------ Body Parser (built into Express) ------
// Parses incoming JSON request bodies and makes them available as req.body
// Without this, req.body would be 'undefined'
app.use(express.json({ limit: '10kb' })); // Limit body size to prevent large payload attacks

// ------ URL-encoded body parser ------
// Parses data from HTML form submissions
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ------ Cookie Parser ------
// Parses cookies from the 'Cookie' request header and makes them
// available as req.cookies. Without this, req.cookies would be undefined.
app.use(cookieParser());

// ------ MongoDB Sanitization ------
// Sanitizes user input to prevent NoSQL Injection attacks.
// Example attack: { "email": { "$gt": "" } }
// MongoDB operators like $gt, $where, $regex could be used to bypass auth.
// mongoSanitize strips $ signs from all keys in req.body, req.params, req.query.
app.use(mongoSanitize());

// ------ General Rate Limiter ------
// Apply the general rate limiter to all /api/* routes
app.use('/api', apiLimiter);

// ============================================================
// STEP 6: Mount Routes
// ============================================================
// app.use(prefix, router) mounts a router at a URL prefix.
// All routes in authRoutes will be prefixed with /api/auth
// All routes in todoRoutes will be prefixed with /api/todos
app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);

// ============================================================
// STEP 7: Health Check Route
// ============================================================
// A simple route to verify the server is running.
// Useful for monitoring services and debugging.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ============================================================
// STEP 8: Error Handling Middleware
// ============================================================
// IMPORTANT: These MUST be after all other app.use() and routes!
// Express processes middleware in order, so these only catch
// errors that "fall through" from the routes above.

app.use(notFound);    // Catches requests to undefined routes (404)
app.use(errorHandler); // Catches all errors passed via next(error)

// ============================================================
// STEP 9: Start the HTTP Server
// ============================================================
// process.env.PORT is set in .env file (or defaults to 5000)
const PORT = process.env.PORT || 5000;

// app.listen() starts a TCP server on the given port.
// The callback runs once the server is ready to accept connections.
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`📡 API base URL: http://localhost:${PORT}/api`);
  console.log(`❤️  Health check: http://localhost:${PORT}/api/health`);
});

// ============================================================
// STEP 10: Handle Unhandled Promise Rejections
// ============================================================
// If a Promise rejects without a .catch() or try/catch block,
// Node.js emits an 'unhandledRejection' event.
// Without this handler, the process would just silently fail.
// This is a "safety net" for unexpected async errors.
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err.message);
  // Gracefully close the server, then exit with error code
  server.close(() => process.exit(1));
});
