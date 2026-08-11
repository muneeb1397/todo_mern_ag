// ============================================================
// src/components/TodoForm.jsx — Create / Edit Todo Form
// ============================================================
//
// This component serves double duty:
//   - When no 'todo' prop is passed → CREATE mode
//   - When a 'todo' prop is passed  → EDIT mode
//
// This is the DRY (Don't Repeat Yourself) principle applied to
// React components — one component handles two related use cases.
//
// CONTROLLED FORM INPUTS:
//   Each input's value is controlled by React state.
//   The flow is:
//     User types → onChange fires → setState() → re-render → input shows new value
//   This is called "controlled" because React is in control of the input value.
//
// FORM SUBMISSION:
//   e.preventDefault() stops the browser's default form submission
//   (which would cause a full page reload). Instead, we handle it manually.
// ============================================================

import { useState } from 'react';
import { useTodos } from '../context/TodoContext.jsx';
import {
  FiX, FiPlus, FiEdit2, FiCalendar, FiFlag, FiAlignLeft, FiType,
} from 'react-icons/fi';

// ============================================================
// Helper: Format a Date for the input[type="date"] value
// ============================================================
// HTML date inputs require the format "YYYY-MM-DD"
// JavaScript's toISOString() gives "YYYY-MM-DDTHH:mm:ss.sssZ"
// We just take the first 10 characters.
const toInputDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toISOString().slice(0, 10);
};

// ============================================================
// Styles
// ============================================================
const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.7)',
    backdropFilter: 'blur(4px)',
    zIndex: 200,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--space-4)',
    animation: 'fadeIn 0.2s ease',
  },
  modal: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: 'var(--space-8)',
    width: '100%',
    maxWidth: '520px',
    boxShadow: 'var(--shadow-lg)',
    animation: 'fadeIn 0.25s ease',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-6)',
  },
  title: {
    fontSize: 'var(--text-xl)',
    fontWeight: 700,
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
  },
  titleIcon: {
    width: '2rem',
    height: '2rem',
    borderRadius: 'var(--radius-md)',
    background: 'var(--primary-glow)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--primary)',
  },
  closeBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '2rem',
    height: '2rem',
    borderRadius: 'var(--radius-md)',
    background: 'transparent',
    border: '1px solid var(--border)',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    fontSize: '1rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-5)',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 'var(--space-4)',
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    color: 'var(--text-secondary)',
    marginBottom: 'var(--space-2)',
  },
  input: {
    width: '100%',
    padding: 'var(--space-3) var(--space-4)',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: 'var(--text-sm)',
    outline: 'none',
    transition: 'border-color var(--transition-fast)',
    fontFamily: 'inherit',
  },
  textarea: {
    width: '100%',
    padding: 'var(--space-3) var(--space-4)',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: 'var(--text-sm)',
    outline: 'none',
    resize: 'vertical',
    minHeight: '80px',
    fontFamily: 'inherit',
    transition: 'border-color var(--transition-fast)',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 'var(--space-3)',
    paddingTop: 'var(--space-4)',
    borderTop: '1px solid var(--border)',
  },
};

// Priority options with colors
const PRIORITY_OPTIONS = [
  { value: 'low',    label: '🔵 Low',    color: 'var(--priority-low)' },
  { value: 'medium', label: '🟡 Medium', color: 'var(--priority-medium)' },
  { value: 'high',   label: '🟠 High',   color: 'var(--priority-high)' },
  { value: 'urgent', label: '🔴 Urgent', color: 'var(--priority-urgent)' },
];

// ============================================================
// TodoForm Component
// ============================================================
// Props:
//   todo       — If present, we're in EDIT mode (pre-fills form)
//   onClose    — Function to close the modal
const TodoForm = ({ todo, onClose }) => {
  const { createTodo, updateTodo } = useTodos();
  const isEditing = Boolean(todo); // If todo exists, we're editing

  // ============================================================
  // Form State
  // ============================================================
  // We initialize each field from the existing todo (edit mode)
  // or with empty defaults (create mode).
  const [formData, setFormData] = useState({
    title:       todo?.title || '',
    description: todo?.description || '',
    priority:    todo?.priority || 'medium',
    dueDate:     toInputDate(todo?.dueDate),
  });

  // Loading state to disable the button while the API call is in progress
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Generic input change handler
  // Uses computed property name [e.target.name] to update the right field
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ============================================================
  // Form Submit Handler
  // ============================================================
  const handleSubmit = async (e) => {
    // CRITICAL: Prevent the browser from reloading the page!
    e.preventDefault();
    setError('');

    // Client-side validation (extra check beyond backend validation)
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateTodo(todo._id, formData);
      } else {
        await createTodo(formData);
      }
      onClose(); // Close modal on success
    } catch (err) {
      // Extract the error message from the API response
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Focus style handler (adds focus ring on inputs)
  const focusStyle = {
    borderColor: 'var(--primary)',
    boxShadow: '0 0 0 3px var(--primary-glow)',
  };

  return (
    // Overlay: clicking outside the modal closes it
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal} role="dialog" aria-modal="true" aria-labelledby="form-title">

        {/* Modal Header */}
        <div style={styles.header}>
          <div style={styles.title} id="form-title">
            <div style={styles.titleIcon}>
              {isEditing ? <FiEdit2 size={14} /> : <FiPlus size={14} />}
            </div>
            {isEditing ? 'Edit Task' : 'New Task'}
          </div>
          <button style={styles.closeBtn} onClick={onClose} aria-label="Close form">
            <FiX />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: 'var(--danger-light)',
            color: 'var(--danger)',
            padding: 'var(--space-3) var(--space-4)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-sm)',
            marginBottom: 'var(--space-4)',
            border: '1px solid rgba(239,68,68,0.3)',
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* The Form */}
        <form onSubmit={handleSubmit} style={styles.form} noValidate>

          {/* Title */}
          <div>
            <label style={styles.label} htmlFor="title">
              <FiType size={13} /> Title *
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="What needs to be done?"
              style={styles.input}
              required
              maxLength={100}
              autoFocus // Focus this input when modal opens
            />
          </div>

          {/* Description */}
          <div>
            <label style={styles.label} htmlFor="description">
              <FiAlignLeft size={13} /> Description
              <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> (optional)</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Add more details..."
              style={styles.textarea}
              maxLength={500}
            />
          </div>

          {/* Priority + Due Date row */}
          <div style={styles.row}>
            {/* Priority */}
            <div>
              <label style={styles.label} htmlFor="priority">
                <FiFlag size={13} /> Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                style={{ ...styles.input, cursor: 'pointer' }}
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label style={styles.label} htmlFor="dueDate">
                <FiCalendar size={13} /> Due Date
              </label>
              <input
                id="dueDate"
                name="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={handleChange}
                style={{ ...styles.input, cursor: 'pointer', colorScheme: 'dark' }}
              />
            </div>
          </div>

          {/* Actions */}
          <div style={styles.actions}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="animate-spin" style={{ display: 'inline-block' }}>⏳</span>
                  {isEditing ? 'Saving...' : 'Creating...'}
                </>
              ) : (
                isEditing ? '💾 Save Changes' : '✅ Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TodoForm;
