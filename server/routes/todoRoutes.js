// ============================================================
// routes/todoRoutes.js — Todo CRUD Route Definitions
// ============================================================
//
// All routes here are PROTECTED — every request must have a
// valid JWT cookie. We achieve this by passing 'protect'
// as middleware before every route handler.
//
// ROUTE PATTERN:
//   router.METHOD(path, [...middlewares], controllerFn)
// ============================================================

const express = require('express');
const { body } = require('express-validator');

const {
  getTodos,
  getTodoById,
  createTodo,
  updateTodo,
  toggleTodo,
  deleteTodo,
} = require('../controllers/todoController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// ============================================================
// Validation rules for creating/updating a todo
// ============================================================
// We define these rules once and reuse them for both POST and PUT.
// DRY principle: Don't Repeat Yourself.
const todoValidationRules = [
  body('title')
    .notEmpty().withMessage('Title is required')
    .trim()
    .isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),

  body('description')
    .optional()          // This field is not required
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be: low, medium, high, or urgent'),

  body('dueDate')
    .optional()
    .isISO8601().withMessage('Due date must be a valid date (ISO 8601 format)')
    .toDate(), // Converts the string to a JavaScript Date object
];

// ============================================================
// GET /api/todos — Fetch all todos for the logged-in user
// POST /api/todos — Create a new todo
// ============================================================
// We chain GET and POST on the same path using .route()
// This is just cleaner syntax — it's equivalent to two separate declarations.
router
  .route('/')
  .get(protect, getTodos)
  .post(protect, todoValidationRules, createTodo);

// ============================================================
// GET    /api/todos/:id — Get one todo by ID
// PUT    /api/todos/:id — Full update of a todo
// DELETE /api/todos/:id — Delete a todo
// ============================================================
router
  .route('/:id')
  .get(protect, getTodoById)
  .put(protect, todoValidationRules, updateTodo)
  .delete(protect, deleteTodo);

// ============================================================
// PATCH /api/todos/:id/toggle — Toggle completed status
// ============================================================
// PATCH is used for PARTIAL updates (we're only changing one field)
router.patch('/:id/toggle', protect, toggleTodo);

module.exports = router;
