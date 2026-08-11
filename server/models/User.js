// ============================================================
// models/User.js — The User Data Schema & Model
// ============================================================
//
// WHAT IS A SCHEMA?
//   A schema is a blueprint that defines the STRUCTURE of a
//   document (record) in a MongoDB collection.
//   Think of it like defining columns in a SQL table, but
//   MongoDB documents are more flexible — they're JSON objects.
//
// WHAT IS A MODEL?
//   A model is a class built from a schema. It gives you
//   methods to Create, Read, Update, and Delete documents:
//     - User.create()       → insert into DB
//     - User.find()         → query DB
//     - User.findById()     → query by _id
//     - User.findByIdAndUpdate() → update
//     - User.findByIdAndDelete() → delete
//
// SECURITY CONCEPTS IN THIS FILE:
//   - Passwords are NEVER stored as plain text
//   - We use bcrypt to hash passwords before saving
//   - We use Mongoose middleware (pre-save hook) to auto-hash
// ============================================================

// Import mongoose to define schemas and models
const mongoose = require('mongoose');

// Import bcryptjs — a library for hashing passwords.
// "Hashing" is a one-way transformation: you can turn a
// password INTO a hash, but you can't reverse a hash back
// to the original password. This keeps passwords safe even
// if your database is breached.
const bcrypt = require('bcryptjs');

// ============================================================
// Define the User Schema
// ============================================================
// mongoose.Schema() takes an object describing each field,
// its type, validation rules, and options.
const userSchema = new mongoose.Schema(
  {
    // ------ NAME FIELD ------
    name: {
      type: String,          // Must be a string
      required: [true, 'Name is required'], // Validation: must have value
      trim: true,            // Auto-removes leading/trailing whitespace
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },

    // ------ EMAIL FIELD ------
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,          // MongoDB enforces no duplicate emails
      lowercase: true,       // Automatically lowercases before saving
      trim: true,
      // 'match' validates against a regular expression (regex)
      // This regex checks that the email looks like: user@domain.com
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },

    // ------ PASSWORD FIELD ------
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      // 'select: false' means this field is EXCLUDED by default
      // in query results. So when we do User.find(), the password
      // hash won't be returned — a security best practice.
      select: false,
    },
  },
  {
    // ------ SCHEMA OPTIONS ------
    // 'timestamps: true' automatically adds two fields:
    //   - createdAt: when the document was first created
    //   - updatedAt: when it was last modified
    timestamps: true,
  }
);

// ============================================================
// Mongoose Middleware — Pre-Save Hook
// ============================================================
// This runs BEFORE a User document is saved to the database.
// It intercepts the save operation and hashes the password.
//
// WHY "pre('save')" instead of hashing in the controller?
//   Because this way, the password is ALWAYS hashed no matter
//   where in the app a user is saved. The model enforces it.
userSchema.pre('save', async function (next) {
  // 'this' refers to the document being saved (the User object)

  // IMPORTANT: Only hash the password if it was actually changed.
  // Without this check, every time you update the user's name or email,
  // their already-hashed password would get hashed again — breaking login!
  if (!this.isModified('password')) {
    return next(); // Skip hashing, move to the next middleware
  }

  // bcrypt.genSalt(12) generates a "salt" — random data added to
  // the password before hashing. The number 12 is the "cost factor":
  //   - Higher = more secure but SLOWER (exponentially)
  //   - 10-12 is the industry standard for most applications
  // A salt prevents "rainbow table" attacks (precomputed hash lookups)
  const salt = await bcrypt.genSalt(12);

  // Hash the plain-text password with the salt.
  // Result: a 60-character string like "$2a$12$..."
  // This replaces the plain-text password in this.password
  this.password = await bcrypt.hash(this.password, salt);

  // Call next() to continue the save operation
  next();
});

// ============================================================
// Instance Method — comparePassword
// ============================================================
// We add a custom method to every User document instance.
// This method compares a plain-text password attempt with
// the stored hash, returning true/false.
//
// Usage: const isMatch = await user.comparePassword('secret123')
userSchema.methods.comparePassword = async function (candidatePassword) {
  // bcrypt.compare() hashes the candidate and compares it
  // to the stored hash — returns true if they match
  return await bcrypt.compare(candidatePassword, this.password);
};

// ============================================================
// Create and Export the Model
// ============================================================
// mongoose.model('User', userSchema) creates a Model class.
// The first argument 'User' becomes the collection name in MongoDB
// (Mongoose pluralizes it automatically → 'users' collection)
const User = mongoose.model('User', userSchema);

module.exports = User;
