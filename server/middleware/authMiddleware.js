// ============================================================
// middleware/authMiddleware.js — JWT Authentication Middleware
// ============================================================
//
// WHAT IS MIDDLEWARE?
//   In Express, "middleware" is a function that sits between
//   the incoming request and the final route handler.
//   It can: read data, modify the request/response, call next(),
//   or end the request cycle entirely.
//
//   Request ──▶ [Middleware 1] ──▶ [Middleware 2] ──▶ [Route Handler]
//                                                       (sends response)
//
// WHAT IS JWT?
//   JWT = JSON Web Token. It's a compact, URL-safe way to
//   represent claims between two parties.
//
//   A JWT has 3 parts separated by dots:
//   HEADER.PAYLOAD.SIGNATURE
//
//   - HEADER:    Algorithm + token type (e.g., HS256)
//   - PAYLOAD:   The actual data (e.g., { userId: "abc", iat: ... })
//   - SIGNATURE: HMAC of header+payload using our secret key
//
//   The SIGNATURE is what makes JWTs secure — you can't
//   tamper with the payload without invalidating the signature.
//
// HOW DOES AUTH WORK IN THIS APP?
//   1. User logs in → server validates credentials
//   2. Server creates a JWT signed with JWT_SECRET
//   3. JWT is stored in an HTTP-only cookie on the client
//   4. On future requests, browser automatically sends the cookie
//   5. THIS middleware verifies the JWT on every protected route
//   6. If valid, we attach the user to req.user for controllers
//
// WHY HTTP-ONLY COOKIES INSTEAD OF localStorage?
//   localStorage can be read by JavaScript → vulnerable to XSS attacks.
//   HTTP-only cookies cannot be accessed by JavaScript at all —
//   only the browser sends them automatically with each request.
// ============================================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ============================================================
// protect — The Authentication Middleware Function
// ============================================================
// Parameters:
//   req  → The incoming request object (contains headers, body, cookies, etc.)
//   res  → The response object (used to send responses back to client)
//   next → A function to call the NEXT middleware or route handler
const protect = async (req, res, next) => {
  try {
    // ------ STEP 1: Extract the JWT ------
    // Web clients send it via HTTP-only cookie.
    // Native mobile clients (React Native / Expo) cannot use cookies the same
    // way, so they send it via the Authorization header: "Bearer <token>".
    // We check the cookie first, then fall back to the header.
    let token = req.cookies.token;

    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }
    }

    // If no token found in either place, reject the request immediately
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized — please log in to access this resource',
      });
    }

    // ------ STEP 2: Verify the JWT ------
    // jwt.verify() does two things:
    //   1. Checks the SIGNATURE (was this token really created by us?)
    //   2. Checks if the token has EXPIRED
    // If either check fails, it throws an error (caught below)
    //
    // 'decoded' will contain the payload we stored when creating the token
    // e.g., { id: "user_mongodb_id", iat: 1234, exp: 5678 }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ------ STEP 3: Fetch the User from the database ------
    // We use the 'id' from the JWT payload to find the actual User document.
    // .select('-password') excludes the password hash from the result.
    //
    // WHY do we fetch from DB instead of just trusting the JWT payload?
    // Because we need to confirm the user still EXISTS and hasn't been deleted.
    const currentUser = await User.findById(decoded.id).select('-password');

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists',
      });
    }

    // ------ STEP 4: Attach user to request object ------
    // We store the user on 'req.user' so that subsequent route handlers
    // can access it without needing to query the DB again.
    req.user = currentUser;

    // ------ STEP 5: Pass control to the next middleware/handler ------
    next();
  } catch (error) {
    // jwt.verify() throws specific errors we can handle gracefully:

    if (error.name === 'JsonWebTokenError') {
      // Token was tampered with or is malformed
      return res.status(401).json({
        success: false,
        message: 'Invalid token — please log in again',
      });
    }

    if (error.name === 'TokenExpiredError') {
      // Token was valid but has expired
      return res.status(401).json({
        success: false,
        message: 'Your session has expired — please log in again',
      });
    }

    // For any other unexpected errors
    return res.status(500).json({
      success: false,
      message: 'Authentication error — please try again',
    });
  }
};

module.exports = { protect };
