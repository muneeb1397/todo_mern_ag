// ============================================================
// mobile/src/components/FilterBar.js — Mobile Search & Filters Component
// ============================================================

import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../constants/theme';

const STATUS_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { id: 'all', label: 'All Priority' },
  { id: 'low', label: '🔵 Low' },
  { id: 'medium', label: '🟡 Med' },
  { id: 'high', label: '🟠 High' },
  { id: 'urgent', label: '🔴 Urgent' },
];

const FilterBar = ({ filters, onFilterChange }) => {
  const { search, status, priority } = filters;

  const handleSearchChange = (text) => {
    onFilterChange({ ...filters, search: text });
  };

  const handleStatusSelect = (st) => {
    onFilterChange({ ...filters, status: st });
  };

  const handlePrioritySelect = (pr) => {
    onFilterChange({ ...filters, priority: pr });
  };

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks..."
          placeholderTextColor={COLORS.textMuted}
          value={search}
          onChangeText={handleSearchChange}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearchChange('')}>
            <Text style={styles.clearIcon}>✖</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Status Filter Pills */}
      <View style={styles.pillsRow}>
        {STATUS_OPTIONS.map((item) => {
          const isActive = status === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.statusPill, isActive && styles.statusPillActive]}
              onPress={() => handleStatusSelect(item.id)}
            >
              <Text style={[styles.statusPillText, isActive && styles.statusPillTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Priority Horizontal Scroll Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.priorityScroll}
      >
        {PRIORITY_OPTIONS.map((item) => {
          const isActive = priority === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.priorityPill, isActive && styles.priorityPillActive]}
              onPress={() => handlePrioritySelect(item.id)}
            >
              <Text style={[styles.priorityPillText, isActive && styles.priorityPillTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputDark,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
    marginBottom: 10,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: SIZES.sm,
    fontFamily: FONTS.regular,
    padding: 0,
  },
  clearIcon: {
    color: COLORS.textMuted,
    fontSize: 12,
    paddingLeft: 8,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  statusPill: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: COLORS.cardDark,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
  },
  statusPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.accentLime,
  },
  statusPillText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.xs,
    fontFamily: FONTS.semiBold,
  },
  statusPillTextActive: {
    color: COLORS.textDark,
    fontWeight: 'bold',
  },
  priorityScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  priorityPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.cardDark,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
  },
  priorityPillActive: {
    backgroundColor: COLORS.accentYellow,
    borderColor: COLORS.goldYellow,
  },
  priorityPillText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.xs,
    fontFamily: FONTS.regular,
  },
  priorityPillTextActive: {
    color: COLORS.textDark,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
});

export default FilterBar;
