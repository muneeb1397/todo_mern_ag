// ============================================================
// mobile/src/components/TodoCard.js — Individual Task Card Component
// ============================================================

import React from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useTodos } from '../context/TodoContext';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';

const PRIORITY_THEMES = {
  low: { label: 'Low', color: COLORS.priorityLow, badgeBg: 'rgba(52, 211, 153, 0.15)' },
  medium: { label: 'Medium', color: COLORS.priorityMedium, badgeBg: 'rgba(132, 204, 22, 0.15)' },
  high: { label: 'High', color: COLORS.priorityHigh, badgeBg: 'rgba(234, 179, 8, 0.15)' },
  urgent: { label: 'Urgent', color: COLORS.priorityUrgent, badgeBg: 'rgba(239, 68, 68, 0.15)' },
};

const TodoCard = ({ todo, onEdit }) => {
  const { toggleTodo, deleteTodo } = useTodos();
  const priorityTheme = PRIORITY_THEMES[todo.priority] || PRIORITY_THEMES.medium;

  const handleToggle = () => {
    toggleTodo(todo._id);
  };

  const handleDelete = () => {
    // Platform native confirm
    if (typeof window !== 'undefined' && window.confirm) {
      if (window.confirm(`Delete task "${todo.title}"?`)) {
        deleteTodo(todo._id);
      }
    } else {
      Alert.alert(
        'Delete Task',
        `Are you sure you want to delete "${todo.title}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => deleteTodo(todo._id) },
        ]
      );
    }
  };

  // Format Due Date
  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formattedDate = formatDate(todo.dueDate);
  const isOverdue = todo.dueDate && !todo.completed && new Date(todo.dueDate) < new Date();

  return (
    <View style={[styles.cardContainer, todo.completed && styles.cardCompleted]}>
      {/* Priority Left Accent Bar */}
      <View style={[styles.accentBar, { backgroundColor: priorityTheme.color }]} />

      <View style={styles.cardMain}>
        <View style={styles.topRow}>
          {/* Checkbox */}
          <TouchableOpacity
            style={[styles.checkbox, todo.completed && styles.checkboxChecked]}
            onPress={handleToggle}
            activeOpacity={0.7}
          >
            {todo.completed && <Text style={styles.checkmark}>✓</Text>}
          </TouchableOpacity>

          {/* Title & Description */}
          <View style={styles.textContainer}>
            <Text style={[styles.title, todo.completed && styles.titleCompleted]}>
              {todo.title}
            </Text>

            {todo.description ? (
              <Text style={styles.description} numberOfLines={2}>
                {todo.description}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Footer Meta Row */}
        <View style={styles.metaRow}>
          <View style={styles.leftMeta}>
            {/* Priority Badge */}
            <View style={[styles.badge, { backgroundColor: priorityTheme.badgeBg }]}>
              <Text style={[styles.badgeText, { color: priorityTheme.color }]}>
                {priorityTheme.label}
              </Text>
            </View>

            {/* Due Date Chip */}
            {formattedDate && (
              <View style={[styles.dateChip, isOverdue && styles.dateChipOverdue]}>
                <Text style={[styles.dateText, isOverdue && styles.dateTextOverdue]}>
                  {isOverdue ? '⚠️ Overdue: ' : '📅 '}{formattedDate}
                </Text>
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(todo)}>
              <Text style={styles.actionBtnText}>✏️</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtnDelete} onPress={handleDelete}>
              <Text style={styles.actionBtnDeleteText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 16,
    marginBottom: 10,
    marginHorizontal: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderDark,
    ...SHADOWS.card,
  },
  cardCompleted: {
    opacity: 0.65,
    backgroundColor: '#0F1E17',
  },
  accentBar: {
    width: 5,
  },
  cardMain: {
    flex: 1,
    padding: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.accentLime,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: COLORS.accentLime,
    borderColor: COLORS.accentLime,
  },
  checkmark: {
    color: COLORS.textDark,
    fontSize: 14,
    fontWeight: 'bold',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: SIZES.base,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: SIZES.xs,
    fontFamily: FONTS.regular,
    marginTop: 4,
    lineHeight: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  leftMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
    textTransform: 'uppercase',
  },
  dateChip: {
    backgroundColor: COLORS.inputDark,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dateChipOverdue: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  dateText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontFamily: FONTS.regular,
  },
  dateTextOverdue: {
    color: COLORS.danger,
    fontWeight: 'bold',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  actionBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  actionBtnText: {
    fontSize: 12,
  },
  actionBtnDelete: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  actionBtnDeleteText: {
    fontSize: 12,
  },
});

export default TodoCard;
