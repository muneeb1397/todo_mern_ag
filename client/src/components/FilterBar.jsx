// ============================================================
// src/components/FilterBar.jsx — Search, Filter, and Sort Bar
// ============================================================
//
// This component provides controls to filter and sort todos.
// It's a CONTROLLED component — all values are stored in the
// parent (DashboardPage) as state, and passed DOWN as props.
//
// CONTROLLED vs UNCONTROLLED COMPONENTS:
//   Controlled:   React state drives the input value.
//                 <input value={search} onChange={setSearch} />
//   Uncontrolled: The DOM drives its own state.
//                 <input ref={inputRef} />
//   Controlled is preferred in React because it gives you full
//   control and makes values easy to read and validate.
// ============================================================

import { FiSearch, FiFilter } from 'react-icons/fi';

const styles = {
  container: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: 'var(--space-4) var(--space-6)',
    marginBottom: 'var(--space-5)',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-3)',
    alignItems: 'center',
  },
  searchWrapper: {
    flex: '1 1 200px',
    position: 'relative',
    minWidth: '200px',
  },
  searchIcon: {
    position: 'absolute',
    left: 'var(--space-3)',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    pointerEvents: 'none', // Icon doesn't intercept clicks
    fontSize: '0.9rem',
  },
  searchInput: {
    width: '100%',
    padding: 'var(--space-2) var(--space-3) var(--space-2) var(--space-8)',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: 'var(--text-sm)',
    outline: 'none',
    transition: 'border-color var(--transition-fast)',
  },
  select: {
    padding: 'var(--space-2) var(--space-3)',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: 'var(--text-sm)',
    cursor: 'pointer',
    outline: 'none',
    transition: 'border-color var(--transition-fast)',
  },
  filterGroup: {
    display: 'flex',
    gap: 'var(--space-2)',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  label: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: 500,
  },
  tabBar: {
    display: 'flex',
    gap: 'var(--space-1)',
    background: 'var(--bg-tertiary)',
    borderRadius: 'var(--radius-md)',
    padding: '3px',
  },
  tab: {
    padding: 'var(--space-1) var(--space-3)',
    borderRadius: 'var(--radius-sm)',
    fontSize: 'var(--text-xs)',
    fontWeight: 600,
    cursor: 'pointer',
    border: 'none',
    transition: 'all var(--transition-fast)',
    color: 'var(--text-muted)',
    background: 'transparent',
  },
  tabActive: {
    background: 'var(--primary)',
    color: '#fff',
    boxShadow: '0 2px 8px var(--primary-glow)',
  },
};

// ============================================================
// FilterBar Component
// ============================================================
// All values flow DOWN from the parent as props.
// When user changes something, we call the setter function (also from parent).
// This is "lifting state up" — state lives in the highest needed ancestor.
const FilterBar = ({ filters, onFilterChange }) => {
  // Destructure filters for clean usage
  const { search, status, priority, sort } = filters;

  // Generic change handler — updates a specific filter key
  // This uses computed property names: { [key]: value }
  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <div style={styles.container}>
      {/* Search Input */}
      <div style={styles.searchWrapper}>
        <FiSearch style={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          // onChange fires every time the user types a character
          onChange={(e) => handleChange('search', e.target.value)}
          style={styles.searchInput}
          aria-label="Search todos"
          id="todo-search"
        />
      </div>

      {/* Status Filter Tabs */}
      <div style={styles.filterGroup}>
        <div style={styles.tabBar}>
          {['all', 'active', 'completed'].map((s) => (
            <button
              key={s}
              style={{
                ...styles.tab,
                // Spread the active style if this is the selected tab
                ...(status === s ? styles.tabActive : {}),
              }}
              onClick={() => handleChange('status', s)}
              aria-pressed={status === s}
            >
              {/* Capitalize first letter */}
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Priority Filter */}
      <div style={styles.filterGroup}>
        <FiFilter size={12} style={{ color: 'var(--text-muted)' }} />
        <select
          value={priority}
          onChange={(e) => handleChange('priority', e.target.value)}
          style={styles.select}
          aria-label="Filter by priority"
        >
          <option value="all">All Priorities</option>
          <option value="low">🔵 Low</option>
          <option value="medium">🟡 Medium</option>
          <option value="high">🟠 High</option>
          <option value="urgent">🔴 Urgent</option>
        </select>
      </div>

      {/* Sort */}
      <div style={styles.filterGroup}>
        <select
          value={sort}
          onChange={(e) => handleChange('sort', e.target.value)}
          style={styles.select}
          aria-label="Sort todos"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="dueDate">Due Date</option>
          <option value="priority">Priority</option>
          <option value="alphabetical">A → Z</option>
        </select>
      </div>
    </div>
  );
};

export default FilterBar;
