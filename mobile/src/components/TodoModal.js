// ============================================================
// mobile/src/components/TodoModal.js — Create / Edit Task Modal Dialog
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useTodos } from '../context/TodoContext';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';

const PRIORITIES = [
  { id: 'low', label: '🔵 Low' },
  { id: 'medium', label: '🟡 Medium' },
  { id: 'high', label: '🟠 High' },
  { id: 'urgent', label: '🔴 Urgent' },
];

const TodoModal = ({ visible, todo, onClose }) => {
  const { createTodo, updateTodo } = useTodos();
  const isEditing = Boolean(todo);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (todo) {
      setTitle(todo.title || '');
      setDescription(todo.description || '');
      setPriority(todo.priority || 'medium');
      setDueDate(todo.dueDate ? new Date(todo.dueDate).toISOString().split('T')[0] : '');
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
    }
    setError('');
  }, [todo, visible]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setSubmitting(true);
    setError('');

    const payload = {
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate || null,
    };

    let res;
    if (isEditing) {
      res = await updateTodo(todo._id, payload);
    } else {
      res = await createTodo(payload);
    }

    setSubmitting(false);
    if (res.success) {
      onClose();
    } else {
      setError(res.error || 'Failed to save task');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {isEditing ? '✏️ Edit Task' : '➕ Create Task'}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✖</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            ) : null}

            {/* Title Input */}
            <Text style={styles.label}>Task Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="What needs to be done?"
              placeholderTextColor={COLORS.textMuted}
              value={title}
              onChangeText={(txt) => {
                setTitle(txt);
                setError('');
              }}
              maxLength={100}
            />

            {/* Description Input */}
            <Text style={styles.label}>Description (optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Add details, links, or notes..."
              placeholderTextColor={COLORS.textMuted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              maxLength={500}
            />

            {/* Priority Selector */}
            <Text style={styles.label}>Priority Level</Text>
            <View style={styles.priorityGrid}>
              {PRIORITIES.map((item) => {
                const isSelected = priority === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.priorityBtn, isSelected && styles.priorityBtnSelected]}
                    onPress={() => setPriority(item.id)}
                  >
                    <Text
                      style={[
                        styles.priorityBtnText,
                        isSelected && styles.priorityBtnTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Due Date Input */}
            <Text style={styles.label}>Due Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 2026-09-15"
              placeholderTextColor={COLORS.textMuted}
              value={dueDate}
              onChangeText={setDueDate}
            />
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onClose}
              disabled={submitting}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.textDark} size="small" />
              ) : (
                <Text style={styles.submitBtnText}>
                  {isEditing ? 'Save Changes' : 'Create Task'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.cardDark,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: COLORS.borderDark,
    ...SHADOWS.card,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderDark,
    marginBottom: 16,
  },
  modalTitle: {
    color: COLORS.accentYellow,
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  closeBtn: {
    padding: 6,
  },
  closeBtnText: {
    color: COLORS.textMuted,
    fontSize: 16,
  },
  formScroll: {
    marginBottom: 16,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: SIZES.xs,
    fontFamily: FONTS.regular,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: SIZES.xs,
    fontFamily: FONTS.semiBold,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: COLORS.inputDark,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: SIZES.sm,
    fontFamily: FONTS.regular,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  priorityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 4,
  },
  priorityBtn: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.inputDark,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderDark,
  },
  priorityBtnSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.accentLime,
  },
  priorityBtnText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.xs,
    fontFamily: FONTS.regular,
  },
  priorityBtnTextSelected: {
    color: COLORS.textDark,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.inputDark,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderDark,
  },
  cancelBtnText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.sm,
    fontWeight: 'bold',
  },
  submitBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.accentYellow,
    alignItems: 'center',
    ...SHADOWS.yellowGlow,
  },
  submitBtnText: {
    color: COLORS.textDark,
    fontSize: SIZES.sm,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
});

export default TodoModal;
