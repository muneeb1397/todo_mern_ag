// ============================================================
// mobile/src/components/ProgressBar.js — Task Completion Progress Card
// ============================================================

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';

const ProgressBar = ({ todos = [] }) => {
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const active = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <View style={styles.cardContainer}>
      <View style={styles.headerRow}>
        <Text style={styles.titleText}>
          {percentage === 100 ? '🎉 All Done!' : '📊 Task Progress'}
        </Text>
        <Text style={styles.percentageText}>{percentage}%</Text>
      </View>

      {/* Progress Track */}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percentage}%` }]} />
      </View>

      {/* Stat Badges */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: COLORS.accentLime }]}>{completed}</Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: COLORS.accentYellow }]}>{active}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 18,
    padding: 18,
    marginHorizontal: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
    ...SHADOWS.card,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.base,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  percentageText: {
    color: COLORS.accentYellow,
    fontSize: SIZES.base,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  track: {
    height: 10,
    backgroundColor: COLORS.inputDark,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 16,
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.accentLime,
    borderRadius: 5,
    // Accent highlight glow
    shadowColor: COLORS.accentYellow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDark,
    paddingTop: 12,
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    color: COLORS.textPrimary,
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: SIZES.xs,
    fontFamily: FONTS.regular,
    marginTop: 2,
  },
});

export default ProgressBar;
