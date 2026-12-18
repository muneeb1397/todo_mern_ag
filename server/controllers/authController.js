// ============================================================
// controllers/authController.js â€” Authentication Business Logic
// ============================================================
//
// WHAT IS A CONTROLLER?
//   A controller handles the BUSINESS LOGIC for a set of routes.
//   When a request comes in, the route calls the controller function,
//   which:
//     1. Reads data from the request
//     2. Validates it
//     3. Interacts with the database (via Models)
//     4. Sends back a response
//
// WHY SEPARATE CONTROLLERS FROM ROUTES?
//   Separation of Concerns â€” routes just define the URL patterns,
//   controllers handle what actually happens. This makes the code:
//     - Easier to test (you can test controllers independently)
//     - Easier to read (each file has one clear purpose)
//     - Easier to maintain (changes in one don't break the other)
//
// FUNCTIONS IN THIS FILE:
//   - register  â†’ POST /api/auth/register
//   - login     â†’ POST /api/auth/login
//   - logout    â†’ POST /api/auth/logout
//   - getMe     â†’ GET  /api/auth/me
// ============================================================

const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

// ============================================================
// HELPER: generateTokenAndSetCookie
// ============================================================
// Creates a JWT and sends it to the client as an HTTP-only cookie.
// This function is reused in both register() and login().
//
// WHY A HELPER FUNCTION?
//   DRY principle â€” Don't Repeat Yourself. Both register and login
//   need to generate a token and set a cookie. We extract that
//   logic into one reusable function.
const generateTokenAndSetCookie = (res, userId) => {
  // jwt.sign(payload, secret, options)
  //   - payload: the data to encode in the token (keep it minimal!)
  //   - secret: our JWT_SECRET from .env (used to sign + verify)
  //   - options: configuration like expiration time
  //
  // WHY only store 'id' in the payload?
  //   The payload is BASE64-encoded (not encrypted!), so don't put
  //   sensitive data like passwords in it. Store just what you need
  //   to identify the user (the MongoDB _id).
  const token = jwt.sign(
    { id: userId },                 // Payload
    process.env.JWT_SECRET,         // Secret signing key
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' } // Options
  );

  // res.cookie(name, value, options) sets a cookie on the response
  res.cookie('token', token, {
    // httpOnly: true â†’ cookie CANNOT be accessed by JavaScript
    // This blocks XSS attacks that try to steal tokens via document.cookie
    httpOnly: true,

    // secure: true â†’ cookie is ONLY sent over HTTPS (encrypted connections)
    // We disable this in development (localhost uses HTTP, not HTTPS)
    secure: process.env.NODE_ENV === 'production',

    // sameSite: 'strict' â†’ cookie is only sent for same-site requests
    // Prevents CSRF (Cross-Site Request Forgery) attacks
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',

    // maxAge: how long the cookie lives in the browser (in milliseconds)
    // 24 * 60 * 60 * 1000 = 1 day
    maxAge: 24 * 60 * 60 * 1000,
  });

  return token;
};

// ============================================================
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public (no auth required)
// ============================================================
const register = async (req, res, next) => {
  try {
    // ------ STEP 1: Validate Input ------
    // validationResult() collects errors from express-validator checks
    // defined in the route file (authRoutes.js)
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // 422 = Unprocessable Entity (validation failed)
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(), // Array of { field, message } objects
      });
    }

    // ------ STEP 2: Destructure request body ------
    // req.body is the JSON data sent from the frontend
    const { name, email, password } = req.body;

    // ------ STEP 3: Check if email already exists ------
    // We check BEFORE trying to create because the duplicate key error
    // from MongoDB is less descriptive than our custom message
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    // ------ STEP 4: Create the User ------
    // User.create() is shorthand for: new User({...}).save()
    // This TRIGGERS the pre('save') hook in User.js that hashes the password!
    const user = await User.create({ name, email, password });

    // ------ STEP 5: Generate JWT and set cookie ------
    // user._id is the MongoDB ObjectId auto-generated for this document
    const token = generateTokenAndSetCookie(res, user._id);
    // ------ STEP 6: Send success response ------
    // 201 = Created (a new resource was successfully created)
    // token is included in the body so native mobile clients can store it.
    return res.status(201).json({
      success: true,
      token,
      message: 'Account created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    // Pass any unhandled errors to the global error handler (errorMiddleware.js)
    next(error);
  }
};

// ============================================================
// @desc    Login an existing user
// @route   POST /api/auth/login
// @access  Public
// ============================================================
const login = async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { email, password } = req.body;

    // ------ Find user by email ------
    // Note: '+password' overrides the 'select: false' we set in the schema.
    // We NEED the password hash here to compare it with the submitted password.
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      // SECURITY NOTE: We return a VAGUE error message on purpose.
      // Don't reveal whether the email exists or not â€” that leaks info
      // that attackers could use to enumerate valid email addresses.
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // ------ Verify password ------
    // We call the custom method we defined in User.js
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password', // Same message â€” keeps it vague
      });
    }

    // ------ Generate JWT and set cookie ------
    const token = generateTokenAndSetCookie(res, user._id);

    // ------ Send success response ------
    return res.status(200).json({
      success: true,
      token,
      message: 'Logged in successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Logout the current user
// @route   POST /api/auth/logout
// @access  Private (requires JWT cookie)
// ============================================================
const logout = (req, res) => {
  // To "log out" with cookies, we simply clear the cookie.
  // We overwrite the 'token' cookie with an empty value
  // and set maxAge to 0 (or expires to a past date) so the
  // browser deletes it immediately.
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0), // Set expiry to Unix epoch (already expired)
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

// ============================================================
// @desc    Get the currently authenticated user's profile
// @route   GET /api/auth/me
// @access  Private
// ============================================================
const getMe = async (req, res) => {
  // By the time this controller runs, the 'protect' middleware
  // has already verified the JWT and attached the user to req.user.
  // So we just return that user object.
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      createdAt: req.user.createdAt,
    },
  });
};

// Export all controller functions to be used in routes
module.exports = { register, login, logout, getMe };
