// ============================================================
// middleware/errorMiddleware.js — Global Error Handler
// ============================================================
//
// WHAT IS A GLOBAL ERROR HANDLER?
//   In Express, you can define a special "error-handling middleware"
//   by giving the function FOUR parameters: (err, req, res, next).
//   Express automatically routes any error passed to next(error)
//   OR thrown in an async handler to this middleware.
//
// WHY CENTRALIZE ERROR HANDLING?
//   Without this, every route would need its own try/catch and
//   error response code. With this, we catch errors in one place,
//   format them consistently, and send clean responses to the client.
//
// HOW DOES AN ERROR REACH HERE?
//   Option A: next(new Error('Something broke'))
//   Option B: throw new Error('Something broke')  (in async handlers)
//   Express catches both and routes to this handler.
// ============================================================

// ============================================================
// notFound — 404 Handler for Undefined Routes
// ============================================================
// If a request reaches this middleware, no route above matched it.
// We create an Error object and pass it forward.
const notFound = (req, res, next) => {
  // Create a new Error with a descriptive message
  const error = new Error(`Route not found: ${req.originalUrl}`);
  // Set the HTTP status code to 404 (Not Found)
  res.status(404);
  // Pass the error to the global error handler below
  next(error);
};

// ============================================================
// errorHandler — Centralized Error Response Formatter
// ============================================================
// This is THE error handler for the entire application.
// It runs whenever any middleware calls next(error) or throws.
//
// Note the 4 parameters — Express uses this signature to
// identify this as an error-handling middleware.
const errorHandler = (err, req, res, next) => {
  // DETERMINE STATUS CODE:
  // If the current status code is 200 (meaning no error was set),
  // change it to 500 (Internal Server Error).
  // Otherwise, keep whatever code was set (e.g., 404, 400, 401).
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // ------ HANDLE SPECIFIC MONGOOSE ERRORS ------

  // CastError: MongoDB couldn't cast a value to the expected type.
  // Most commonly: an invalid MongoDB ObjectId (e.g., "abc" instead of "507f1f77bcf86cd799439011")
  // This happens when a route like GET /api/todos/:id gets a bad ID.
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found — invalid ID format';
  }

  // ValidationError: Mongoose schema validation failed.
  // (e.g., required field missing, maxlength exceeded)
  if (err.name === 'ValidationError') {
    statusCode = 400; // 400 = Bad Request
    // Mongoose ValidationError has an 'errors' object with multiple errors.
    // We extract and join all messages into one readable string.
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  // Duplicate Key Error: MongoDB error code 11000
  // Happens when trying to insert a document that violates a 'unique' index.
  // In our case: trying to register with an email that's already taken.
  if (err.code === 11000) {
    statusCode = 409; // 409 = Conflict
    // Extract the field name from the error's 'keyValue' object
    const field = Object.keys(err.keyValue)[0];
    message = `An account with this ${field} already exists`;
  }

  // ------ SEND THE ERROR RESPONSE ------
  res.status(statusCode).json({
    success: false,
    message,
    // Only include a full stack trace in development mode.
    // In production, we hide implementation details from clients
    // (for security reasons — attackers shouldn't see your file structure).
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = { notFound, errorHandler };
