// ============================================================
// routes/authRoutes.js — Authentication Route Definitions
// ============================================================
//
// WHAT IS A ROUTER IN EXPRESS?
//   express.Router() creates a mini-application that handles
//   routes independently. We can then "mount" this router in
//   server.js at a specific path prefix (e.g., /api/auth).
//
// HOW DOES ROUTING WORK?
//   When a request arrives, Express matches it to a route:
//     1. HTTP method  (GET, POST, PUT, DELETE, PATCH)
//     2. URL path     (/api/auth/login)
//   If both match, the corresponding handler is called.
//
// VALIDATION WITH express-validator:
//   We define validation rules as an array of middleware
//   that run BEFORE the controller. This is called a
//   "validation chain" or "middleware pipeline".
//
//   The validation checks run, then validationResult() in
//   the controller checks if any of them failed.
// ============================================================

const express = require('express');
const { body } = require('express-validator'); // 'body' validates req.body fields

const { register, login, logout, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');

// Create a new router instance
const router = express.Router();

// ============================================================
// POST /api/auth/register
// ============================================================
// Validation pipeline (runs before 'register' controller):
router.post(
  '/register',
  authLimiter, // Rate limit this endpoint
  [
    // body('fieldName') selects the field from req.body
    // .notEmpty() → field must not be empty
    // .withMessage() → custom error message if validation fails
    body('name')
      .notEmpty().withMessage('Name is required')
      .trim()
      .isLength({ max: 50 }).withMessage('Name cannot exceed 50 characters'),

    body('email')
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please provide a valid email')
      .normalizeEmail(), // Normalizes email (lowercases, removes dots in gmail, etc.)

    body('password')
      .notEmpty().withMessage('Password is required')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
      .matches(/\d/).withMessage('Password must contain at least one number'),
  ],
  register // The controller function
);

// ============================================================
// POST /api/auth/login
// ============================================================
router.post(
  '/login',
  authLimiter, // Strict rate limiting for login
  [
    body('email')
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please provide a valid email')
      .normalizeEmail(),

    body('password')
      .notEmpty().withMessage('Password is required'),
  ],
  login
);

// ============================================================
// POST /api/auth/logout
// ============================================================
// 'protect' runs first to verify the user is logged in,
// then 'logout' clears their cookie.
router.post('/logout', protect, logout);

// ============================================================
// GET /api/auth/me
// ============================================================
// Protected route — returns the logged-in user's profile
router.get('/me', protect, getMe);

module.exports = router;
