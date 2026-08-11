// ============================================================
// models/Todo.js — The Todo Data Schema & Model
// ============================================================
//
// Each user will have their own set of todos.
// We ASSOCIATE todos with users using a "reference" field —
// this is how you do RELATIONSHIPS in MongoDB (unlike SQL
// which uses foreign keys, MongoDB uses document references).
//
// DATA RELATIONSHIP:
//   User (1) ────── has many ──────▶ Todos (many)
//   One user can have many todos, but each todo belongs to
//   exactly one user. This is a "one-to-many" relationship.
// ============================================================

const mongoose = require('mongoose');

// ============================================================
// Todo Schema Definition
// ============================================================
const todoSchema = new mongoose.Schema(
  {
    // ------ USER REFERENCE ------
    // This field stores the MongoDB ObjectId of the user who owns this todo.
    // 'ref: "User"' tells Mongoose it references the User model.
    // This allows us to use .populate('user') to fetch full user data.
    user: {
      type: mongoose.Schema.Types.ObjectId, // MongoDB's unique ID type
      ref: 'User',                          // References the User model
      required: true,                        // Every todo MUST belong to a user
    },

    // ------ TITLE ------
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    // ------ DESCRIPTION (Optional) ------
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '', // Default to empty string if not provided
    },

    // ------ COMPLETED STATUS ------
    // Boolean field tracking whether the task is done
    completed: {
      type: Boolean,
      default: false, // New todos start as NOT completed
    },

    // ------ PRIORITY ------
    // We use an 'enum' to restrict the allowed values.
    // 'enum' validation will reject any value not in the list.
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high', 'urgent'],
        message: 'Priority must be: low, medium, high, or urgent',
      },
      default: 'medium',
    },

    // ------ DUE DATE (Optional) ------
    // Stored as a JavaScript Date object in MongoDB.
    // Dates are stored internally as milliseconds since Unix epoch.
    dueDate: {
      type: Date,
      default: null, // Optional field — no due date by default
    },
  },
  {
    // Automatically adds 'createdAt' and 'updatedAt' timestamps
    timestamps: true,
  }
);

// ============================================================
// Index for Performance
// ============================================================
// An "index" in a database is like the index in a book —
// it makes lookups much faster. Without an index, MongoDB
// would scan every document. With an index, it can jump
// directly to matching documents.
//
// We create a compound index on 'user' + 'createdAt' because
// our most common query is: "Get all todos for this user,
// sorted by creation date."
todoSchema.index({ user: 1, createdAt: -1 });
// 1 = ascending sort, -1 = descending sort

// ============================================================
// Create and Export the Model
// ============================================================
const Todo = mongoose.model('Todo', todoSchema);

module.exports = Todo;
