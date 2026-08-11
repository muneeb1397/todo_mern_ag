// ============================================================
// middleware/rateLimiter.js — Brute-Force Attack Protection
// ============================================================
//
// WHAT IS A BRUTE-FORCE ATTACK?
//   An attacker writes a script that tries thousands of
//   username/password combinations per second until they
//   find a valid one. Without rate limiting, your server
//   would process ALL of those requests.
//
// WHAT IS RATE LIMITING?
//   Rate limiting restricts how many requests a single IP
//   address can make in a given time window.
//   Example: "Maximum 5 login attempts per 15 minutes per IP"
//
// WHAT IS express-rate-limit?
//   A popular npm package that implements rate limiting as
//   Express middleware. We configure it and apply it to
//   specific routes (like /api/auth/login).
// ============================================================

const rateLimit = require('express-rate-limit');

// ============================================================
// authLimiter — Strict limit for authentication routes
// ============================================================
// Applied to: POST /api/auth/login and POST /api/auth/register
// Why these routes? Because:
//   - Login is the target of brute-force attacks
//   - Register can be abused to create spam accounts
const authLimiter = rateLimit({
  // windowMs: the time window in milliseconds
  // 15 * 60 * 1000 = 15 minutes (in milliseconds)
  windowMs: 15 * 60 * 1000,

  // max: maximum number of requests per IP in the windowMs period
  // After 10 failed attempts, the IP is blocked for 15 minutes
  max: 10,

  // message: the response sent when the limit is exceeded
  message: {
    success: false,
    message:
      'Too many login attempts from this IP. Please try again after 15 minutes.',
  },

  // standardHeaders: adds 'RateLimit-*' headers to responses
  // This lets clients know how many requests they have remaining
  standardHeaders: true,

  // legacyHeaders: disables the older 'X-RateLimit-*' headers
  legacyHeaders: false,
});

// ============================================================
// apiLimiter — General limit for all API routes
// ============================================================
// A more lenient limiter applied to all API routes.
// Protects against DoS (Denial of Service) attacks where an
// attacker floods your server with requests to slow it down.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // 100 requests per 15 minutes per IP
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { authLimiter, apiLimiter };
