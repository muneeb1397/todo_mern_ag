// ============================================================
// src/components/TodoCard.jsx — Individual Todo Display Card
// ============================================================
//
// This component displays ONE todo item.
// It shows:
//   - Checkbox to toggle completion
//   - Title and description
//   - Priority badge
//   - Due date (with overdue warning)
//   - Edit and delete action buttons
//
// It receives the todo data as a prop from the parent component
// (DashboardPage) and calls functions from TodoContext.
//
// PROP TYPES:
//   todo   — The todo object from MongoDB
//   onEdit — Function to open the edit modal (passed from parent)
//
// DATE HANDLING:
//   We use the 'date-fns' library for date formatting.
//   It makes date operations much cleaner than vanilla JS Date.
// ============================================================

import { useState } from 'react';
import { useTodos } from '../context/TodoContext.jsx';
import { format, isPast, isToday, formatDistanceToNow } from 'date-fns';
import { FiEdit2, FiTrash2, FiCalendar, FiAlertCircle } from 'react-icons/fi';

// ============================================================
// Priority configuration — maps priority string to UI values
// ============================================================
const PRIORITY_CONFIG = {
  low:    { label: 'Low',    color: 'var(--priority-low)',    emoji: '🔵' },
  medium: { label: 'Medium', color: 'var(--priority-medium)', emoji: '🟡' },
  high:   { label: 'High',   color: 'var(--priority-high)',   emoji: '🟠' },
  urgent: { label: 'Urgent', color: 'var(--priority-urgent)', emoji: '🔴' },
};

// ============================================================
// Styles
// ============================================================
const styles = {
  card: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-4) var(--space-5)',
    display: 'flex',
    gap: 'var(--space-4)',
    alignItems: 'flex-start',
    transition: 'all var(--transition-base)',
    position: 'relative',
    overflow: 'hidden',
    animation: 'fadeIn 0.3s ease',
  },
  // Left colored accent bar — uses priority color
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '3px',
    borderRadius: 'var(--radius-lg) 0 0 var(--radius-lg)',
  },
  checkboxContainer: {
    flexShrink: 0,
    paddingTop: '2px',
  },
  checkbox: {
    width: '1.25rem',
    height: '1.25rem',
    cursor: 'pointer',
    accentColor: 'var(--primary)', // Colors the native checkbox
    transition: 'opacity var(--transition-fast)',
  },
  content: {
    flex: 1,
    minWidth: 0, // Allows text to truncate inside flex
  },
  title: {
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: 'var(--space-1)',
    transition: 'all var(--transition-base)',
    wordBreak: 'break-word',
  },
  titleCompleted: {
    textDecoration: 'line-through',
    color: 'var(--text-muted)',
  },
  description: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text-secondary)',
    marginBottom: 'var(--space-3)',
    lineHeight: '1.5',
    wordBreak: 'break-word',
  },
  meta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-2)',
    alignItems: 'center',
  },
  dueDate: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: 'var(--text-xs)',
    fontWeight: 500,
    padding: '2px var(--space-2)',
    borderRadius: 'var(--radius-full)',
  },
  actions: {
    display: 'flex',
    gap: 'var(--space-1)',
    flexShrink: 0,
  },
  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '2rem',
    height: '2rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)',
    background: 'transparent',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    fontSize: '0.875rem',
  },
};

// ============================================================
// DueDateChip — Shows the due date with color coding
// ============================================================
const DueDateChip = ({ dueDate, completed }) => {
  if (!dueDate) return null;

  const date = new Date(dueDate);
  const overdue = !completed && isPast(date) && !isToday(date);
  const dueToday = !completed && isToday(date);

  // Determine the chip's color based on urgency
  const chipStyle = {
    ...styles.dueDate,
    background: overdue
      ? 'var(--danger-light)'
      : dueToday
      ? 'var(--warning-light)'
      : 'var(--bg-tertiary)',
    color: overdue
      ? 'var(--danger)'
      : dueToday
      ? 'var(--warning)'
      : 'var(--text-secondary)',
  };

  return (
    <span style={chipStyle}>
      {overdue ? <FiAlertCircle size={11} /> : <FiCalendar size={11} />}
      {overdue && 'Overdue · '}
      {dueToday ? 'Due today' : format(date, 'MMM d, yyyy')}
    </span>
  );
};

// ============================================================
// TodoCard Component
// ============================================================
const TodoCard = ({ todo, onEdit }) => {
  const { toggleTodo, deleteTodo } = useTodos();

  // Local loading states for optimistic-like UX
  const [toggling, setToggling]   = useState(false);
  const [deleting, setDeleting]   = useState(false);

  const priorityConfig = PRIORITY_CONFIG[todo.priority] || PRIORITY_CONFIG.medium;

  // ---- Toggle Handler ----
  const handleToggle = async () => {
    setToggling(true);
    try {
      await toggleTodo(todo._id);
    } finally {
      setToggling(false);
    }
  };

  // ---- Delete Handler ----
  const handleDelete = async () => {
    // window.confirm is a simple browser dialog — not ideal for
    // production apps (use a proper modal), but great for learning.
    if (!window.confirm('Delete this task?')) return;
    setDeleting(true);
    try {
      await deleteTodo(todo._id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      style={{
        ...styles.card,
        opacity: deleting ? 0.5 : 1,
        transform: deleting ? 'scale(0.98)' : 'scale(1)',
        // Completed cards are slightly dimmed
        ...(todo.completed ? { opacity: 0.7 } : {}),
      }}
      // Hover effect applied via onMouseEnter/Leave
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-focus)';
        e.currentTarget.style.transform = 'translateY(-1px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Left accent bar — colored by priority */}
      <div
        style={{
          ...styles.accentBar,
          background: priorityConfig.color,
        }}
      />

      {/* Checkbox */}
      <div style={styles.checkboxContainer}>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          disabled={toggling}
          style={styles.checkbox}
          aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
          id={`todo-check-${todo._id}`}
        />
      </div>

      {/* Main Content */}
      <div style={styles.content}>
        {/* Title */}
        <div
          style={{
            ...styles.title,
            ...(todo.completed ? styles.titleCompleted : {}),
          }}
        >
          {todo.title}
        </div>

        {/* Description */}
        {todo.description && (
          <div style={styles.description}>{todo.description}</div>
        )}

        {/* Meta row: priority badge + due date */}
        <div style={styles.meta}>
          {/* Priority Badge */}
          <span className={`badge badge-${todo.priority}`}>
            {priorityConfig.emoji} {priorityConfig.label}
          </span>

          {/* Due Date */}
          <DueDateChip dueDate={todo.dueDate} completed={todo.completed} />

          {/* Completion timestamp */}
          {todo.completed && (
            <span style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}>
              ✅ Completed
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={styles.actions}>
        {/* Edit Button */}
        <button
          style={styles.actionBtn}
          onClick={() => onEdit(todo)}
          title="Edit task"
          aria-label={`Edit "${todo.title}"`}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--primary-glow)';
            e.currentTarget.style.borderColor = 'var(--primary)';
            e.currentTarget.style.color = 'var(--primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.color = 'inherit';
          }}
        >
          <FiEdit2 />
        </button>

        {/* Delete Button */}
        <button
          style={styles.actionBtn}
          onClick={handleDelete}
          disabled={deleting}
          title="Delete task"
          aria-label={`Delete "${todo.title}"`}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--danger-light)';
            e.currentTarget.style.borderColor = 'var(--danger)';
            e.currentTarget.style.color = 'var(--danger)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.color = 'inherit';
          }}
        >
          <FiTrash2 />
        </button>
      </div>
    </div>
  );
};

export default TodoCard;
