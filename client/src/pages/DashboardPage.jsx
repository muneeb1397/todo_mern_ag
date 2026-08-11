// ============================================================
// src/pages/DashboardPage.jsx — Main Application Dashboard
// ============================================================
//
// This is the MAIN PAGE of the app — where users manage todos.
// It composes multiple components:
//   - Navbar      → top navigation
//   - ProgressBar → completion stats
//   - FilterBar   → search/filter/sort controls
//   - TodoCard    → individual todo items (list)
//   - TodoForm    → modal for create/edit
//
// STATE MANAGEMENT ON THIS PAGE:
//   - 'filters' state: drives what the FilterBar shows and what
//     todos are fetched from the server.
//   - 'editingTodo': which todo is being edited (null = create mode)
//   - 'showForm': whether the create/edit modal is visible
//
// DATA FLOW:
//   DashboardPage
//     ├── reads  todos from TodoContext
//     ├── calls  fetchTodos() from TodoContext
//     ├── passes todos down to TodoCard
//     └── passes filters down to FilterBar
//
// useEffect for DATA FETCHING:
//   When the page loads (or filters change), we fetch todos
//   from the server with the current filter settings.
//   We use useEffect with [filters] as dependency.
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import { useTodos } from '../context/TodoContext.jsx';
import Navbar from '../components/Navbar.jsx';
import TodoCard from '../components/TodoCard.jsx';
import TodoForm from '../components/TodoForm.jsx';
import FilterBar from '../components/FilterBar.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import Loader from '../components/Loader.jsx';
import { FiPlus, FiInbox } from 'react-icons/fi';

// ============================================================
// Styles
// ============================================================
const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg-primary)',
  },
  main: {
    maxWidth: '860px',
    margin: '0 auto',
    padding: 'var(--space-8) var(--space-6)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 'var(--space-6)',
    gap: 'var(--space-4)',
    flexWrap: 'wrap',
  },
  pageTitle: {
    fontSize: 'var(--text-3xl)',
    fontWeight: 800,
    color: 'var(--text-primary)',
    lineHeight: 1.2,
  },
  pageTitleHighlight: {
    background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  pageSubtitle: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text-secondary)',
    marginTop: 'var(--space-1)',
  },
  addBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    padding: 'var(--space-3) var(--space-5)',
    background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    boxShadow: '0 4px 15px var(--primary-glow)',
    flexShrink: 0,
    fontFamily: 'inherit',
  },
  todoList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-3)',
  },
  emptyState: {
    textAlign: 'center',
    padding: 'var(--space-16) var(--space-4)',
    color: 'var(--text-muted)',
    animation: 'fadeIn 0.4s ease',
  },
  emptyIcon: {
    fontSize: '4rem',
    marginBottom: 'var(--space-4)',
    opacity: 0.4,
  },
  emptyTitle: {
    fontSize: 'var(--text-xl)',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    marginBottom: 'var(--space-2)',
  },
  emptyText: {
    fontSize: 'var(--text-sm)',
    maxWidth: '300px',
    margin: '0 auto',
    lineHeight: 1.6,
  },
  errorBanner: {
    background: 'var(--danger-light)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-4)',
    color: 'var(--danger)',
    textAlign: 'center',
    marginBottom: 'var(--space-4)',
  },
};

// ============================================================
// Default Filter State
// ============================================================
const DEFAULT_FILTERS = {
  search:   '',
  status:   'all',      // 'all' | 'active' | 'completed'
  priority: 'all',      // 'all' | 'low' | 'medium' | 'high' | 'urgent'
  sort:     'newest',   // 'newest' | 'oldest' | 'dueDate' | 'priority' | 'alphabetical'
};

// ============================================================
// DashboardPage Component
// ============================================================
const DashboardPage = () => {
  const { todos, loading, error, fetchTodos } = useTodos();

  // Whether the create/edit modal is open
  const [showForm, setShowForm]     = useState(false);
  // The todo being edited (null = we're in create mode)
  const [editingTodo, setEditingTodo] = useState(null);
  // Current filter settings
  const [filters, setFilters]       = useState(DEFAULT_FILTERS);

  // ============================================================
  // Fetch todos when filters change
  // ============================================================
  useEffect(() => {
    // Build the params object for the API call
    // Only include non-'all' values to keep the URL clean
    const params = {};

    if (filters.search)            params.search = filters.search;
    if (filters.priority !== 'all') params.priority = filters.priority;
    if (filters.sort !== 'newest') params.sort = filters.sort;

    // Handle status filter
    if (filters.status === 'active')    params.completed = false;
    if (filters.status === 'completed') params.completed = true;

    // Fetch from server
    fetchTodos(params);

    // Dependency array: re-run this effect whenever 'filters' changes.
    // This is a "reactive" pattern — the UI stays in sync with state.
  }, [filters, fetchTodos]);

  // ============================================================
  // Event Handlers
  // ============================================================
  const openCreateForm = () => {
    setEditingTodo(null); // null = create mode
    setShowForm(true);
  };

  const openEditForm = (todo) => {
    setEditingTodo(todo); // Pass the todo to pre-fill the form
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTodo(null);
  };

  // ============================================================
  // Get today's date string for greeting
  // ============================================================
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div style={styles.page}>
      {/* Top Navigation */}
      <Navbar />

      <main style={styles.main}>
        {/* Page Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.pageTitle}>
              My{' '}
              <span style={styles.pageTitleHighlight}>Tasks</span>
            </h1>
            <p style={styles.pageSubtitle}>{today}</p>
          </div>

          {/* Create Todo Button */}
          <button
            style={styles.addBtn}
            onClick={openCreateForm}
            id="add-todo-btn"
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 25px var(--primary-glow)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px var(--primary-glow)';
            }}
          >
            <FiPlus strokeWidth={2.5} />
            New Task
          </button>
        </div>

        {/* Progress Bar (only show if there are todos) */}
        {todos.length > 0 && <ProgressBar todos={todos} />}

        {/* Filter / Search Bar */}
        <FilterBar filters={filters} onFilterChange={setFilters} />

        {/* Error State */}
        {error && (
          <div style={styles.errorBanner}>
            ⚠️ {error} — <button onClick={() => fetchTodos()} style={{ color: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}>Retry</button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <Loader />
        ) : todos.length === 0 ? (
          /* Empty State */
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>
              <FiInbox />
            </div>
            <div style={styles.emptyTitle}>
              {filters.search || filters.status !== 'all' || filters.priority !== 'all'
                ? 'No tasks match your filters'
                : 'No tasks yet!'}
            </div>
            <p style={styles.emptyText}>
              {filters.search || filters.status !== 'all' || filters.priority !== 'all'
                ? 'Try adjusting your search or filters.'
                : 'Click "New Task" above to create your first task and get started!'}
            </p>
          </div>
        ) : (
          /* Todo List */
          <div style={styles.todoList}>
            {/*
              .map() transforms each todo object into a TodoCard component.
              'key' is required by React to efficiently update the list.
              It must be unique — we use the MongoDB _id.
            */}
            {todos.map((todo) => (
              <TodoCard
                key={todo._id}
                todo={todo}
                onEdit={openEditForm}
              />
            ))}
          </div>
        )}
      </main>

      {/* Create/Edit Modal — only rendered when showForm is true */}
      {/*
        This is CONDITIONAL RENDERING:
        If showForm is true, render <TodoForm />
        If showForm is false, render nothing (null)
        
        React unmounts the component when it disappears,
        which resets all its internal state — perfect for a form!
      */}
      {showForm && (
        <TodoForm todo={editingTodo} onClose={closeForm} />
      )}
    </div>
  );
};

export default DashboardPage;
