// ============================================================
// controllers/todoController.js — CRUD Operations for Todos
// ============================================================
//
// This controller handles all CRUD operations:
//   C — Create  (POST   /api/todos)
//   R — Read    (GET    /api/todos  and  GET /api/todos/:id)
//   U — Update  (PUT    /api/todos/:id  and  PATCH /api/todos/:id/toggle)
//   D — Delete  (DELETE /api/todos/:id)
//
// ALL routes here are PROTECTED — they require a valid JWT.
// The 'protect' middleware runs first and puts the logged-in
// user on req.user before these controllers are called.
//
// IMPORTANT SECURITY PRINCIPLE:
//   Every query includes `user: req.user._id` to ensure users
//   can ONLY see and modify THEIR OWN todos.
//   Without this, a user could read/delete anyone's todos!
// ============================================================

const { validationResult } = require('express-validator');
const Todo = require('../models/Todo');

// ============================================================
// @desc    Get all todos for the logged-in user
// @route   GET /api/todos
// @access  Private
// ============================================================
const getTodos = async (req, res, next) => {
  try {
    // ------ Build a dynamic query from URL query parameters ------
    // URL example: GET /api/todos?completed=true&priority=high&search=groceries
    // req.query gives us: { completed: 'true', priority: 'high', search: 'groceries' }

    // Start with the filter: ALWAYS include the user's ID for security
    const filter = { user: req.user._id };

    // Filter by completion status
    // req.query.completed is a STRING ('true'/'false'), so we convert to Boolean
    if (req.query.completed !== undefined) {
      filter.completed = req.query.completed === 'true';
    }

    // Filter by priority
    if (req.query.priority && req.query.priority !== 'all') {
      filter.priority = req.query.priority;
    }

    // Full-text search on title and description using a regex
    // $regex: case-insensitive search for the query string
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    // ------ Build the sort object ------
    // Default sort: newest first (createdAt descending)
    let sortBy = { createdAt: -1 };

    if (req.query.sort) {
      switch (req.query.sort) {
        case 'oldest':
          sortBy = { createdAt: 1 };
          break;
        case 'priority':
          // Custom priority order: urgent > high > medium > low
          // MongoDB doesn't natively sort by custom order, so we use
          // a workaround: sort alphabetically (high, low, medium, urgent)
          // Better solution would be to use numeric priority values
          sortBy = { priority: 1, createdAt: -1 };
          break;
        case 'dueDate':
          // Sort by due date ascending (soonest deadline first)
          // Documents with no due date (null) will appear last
          sortBy = { dueDate: 1 };
          break;
        case 'alphabetical':
          sortBy = { title: 1 };
          break;
        default:
          sortBy = { createdAt: -1 };
      }
    }

    // ------ Execute the database query ------
    // .find(filter) returns all matching documents
    // .sort(sortBy) sorts the results
    const todos = await Todo.find(filter).sort(sortBy);

    return res.status(200).json({
      success: true,
      count: todos.length, // Total number of todos returned
      todos,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Get a single todo by its ID
// @route   GET /api/todos/:id
// @access  Private
// ============================================================
const getTodoById = async (req, res, next) => {
  try {
    // req.params.id comes from the URL (':id' placeholder in the route)
    // e.g., GET /api/todos/507f1f77bcf86cd799439011 → req.params.id = "507f..."
    const todo = await Todo.findOne({
      _id: req.params.id,    // Match by MongoDB ObjectId
      user: req.user._id,    // SECURITY: must belong to requesting user
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found',
      });
    }

    return res.status(200).json({ success: true, todo });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Create a new todo
// @route   POST /api/todos
// @access  Private
// ============================================================
const createTodo = async (req, res, next) => {
  try {
    // Validate input from express-validator rules in todoRoutes.js
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { title, description, priority, dueDate } = req.body;

    // Create the todo and automatically associate it with the logged-in user
    const todo = await Todo.create({
      user: req.user._id, // Attach the user's ID to this todo
      title,
      description,
      priority,
      dueDate: dueDate || null,
    });

    // 201 = Created
    return res.status(201).json({
      success: true,
      message: 'Todo created successfully',
      todo,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Update a todo (full update)
// @route   PUT /api/todos/:id
// @access  Private
// ============================================================
const updateTodo = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { title, description, priority, dueDate, completed } = req.body;

    // findOneAndUpdate(filter, update, options)
    //   - filter: find the document matching BOTH the ID and the user
    //   - update: '$set' operator updates only the specified fields
    //   - options:
    //       new: true   → return the UPDATED document (not the old one)
    //       runValidators: true → run schema validators on the update
    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id }, // Security filter
      { $set: { title, description, priority, dueDate, completed } },
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Todo updated successfully',
      todo,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Toggle a todo's completed status
// @route   PATCH /api/todos/:id/toggle
// @access  Private
// ============================================================
// WHY a separate PATCH endpoint for toggle?
//   PATCH is for PARTIAL updates. Toggling is a common, atomic
//   operation that deserves its own endpoint instead of requiring
//   the full todo body to be sent.
const toggleTodo = async (req, res, next) => {
  try {
    // First, find the current todo to get its current 'completed' state
    const todo = await Todo.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found',
      });
    }

    // Flip the boolean: true → false, false → true
    todo.completed = !todo.completed;

    // .save() triggers Mongoose validators and the updatedAt timestamp
    await todo.save();

    return res.status(200).json({
      success: true,
      message: `Todo marked as ${todo.completed ? 'completed' : 'active'}`,
      todo,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Delete a todo
// @route   DELETE /api/todos/:id
// @access  Private
// ============================================================
const deleteTodo = async (req, res, next) => {
  try {
    // findOneAndDelete finds and removes in a single atomic operation
    const todo = await Todo.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id, // Security: can only delete your OWN todos
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found',
      });
    }

    // 200 with a message (some APIs use 204 No Content for deletes,
    // but 200 with a message is more user-friendly)
    return res.status(200).json({
      success: true,
      message: 'Todo deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTodos,
  getTodoById,
  createTodo,
  updateTodo,
  toggleTodo,
  deleteTodo,
};
