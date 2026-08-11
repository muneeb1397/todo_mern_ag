// ============================================================
// src/components/ProgressBar.jsx — Completion Progress Bar
// ============================================================
//
// Shows a visual progress bar representing how many todos
// the user has completed out of the total.
//
// COMPUTED STATE (derived data):
//   We don't store "completionPercentage" as separate state.
//   Instead, we CALCULATE it from existing data (todos array).
//   This avoids state synchronization bugs.
// ============================================================

const styles = {
  container: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: 'var(--space-5) var(--space-6)',
    marginBottom: 'var(--space-6)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-3)',
  },
  label: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
  },
  percentage: {
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    color: 'var(--primary-light)',
  },
  track: {
    width: '100%',
    height: '8px',
    background: 'var(--bg-tertiary)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 'var(--radius-full)',
    background: 'linear-gradient(90deg, var(--primary), var(--success))',
    // CSS transition animates the width change smoothly
    transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
    position: 'relative',
  },
  stats: {
    display: 'flex',
    gap: 'var(--space-6)',
    marginTop: 'var(--space-4)',
    paddingTop: 'var(--space-4)',
    borderTop: '1px solid var(--border)',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  statValue: {
    fontSize: 'var(--text-xl)',
    fontWeight: 800,
    color: 'var(--text-primary)',
  },
  statLabel: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
};

// ============================================================
// ProgressBar Component
// ============================================================
// Props:
//   todos (array) — the full list of todos
const ProgressBar = ({ todos }) => {
  const total     = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const active    = total - completed;

  // Avoid division by zero — if no todos, progress is 0%
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Dynamic color: green when all done, indigo otherwise
  const fillColor =
    percentage === 100
      ? 'linear-gradient(90deg, var(--success), #34d399)'
      : 'linear-gradient(90deg, var(--primary), var(--success))';

  return (
    <div style={styles.container} className="animate-fade-in">
      <div style={styles.header}>
        <span style={styles.label}>
          {percentage === 100 ? '🎉' : '📊'} Progress
        </span>
        <span style={styles.percentage}>{percentage}%</span>
      </div>

      {/* The progress track is like a container, the fill shows progress */}
      <div
        style={styles.track}
        role="progressbar"           /* Accessibility: tells screen readers this is a progress bar */
        aria-valuenow={percentage}   /* Current value */
        aria-valuemin={0}            /* Minimum value */
        aria-valuemax={100}          /* Maximum value */
        aria-label="Task completion progress"
      >
        <div
          style={{
            ...styles.fill,
            width: `${percentage}%`, // The width IS the progress!
            background: fillColor,
          }}
        />
      </div>

      {/* Stats row */}
      <div style={styles.stats}>
        <div style={styles.stat}>
          <span style={styles.statValue}>{total}</span>
          <span style={styles.statLabel}>Total</span>
        </div>
        <div style={styles.stat}>
          <span style={{ ...styles.statValue, color: 'var(--success)' }}>{completed}</span>
          <span style={styles.statLabel}>Done</span>
        </div>
        <div style={styles.stat}>
          <span style={{ ...styles.statValue, color: 'var(--primary-light)' }}>{active}</span>
          <span style={styles.statLabel}>Active</span>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;
