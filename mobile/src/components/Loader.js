// ============================================================
// mobile/src/components/Loader.js — Styled Mobile Loading Spinner
// ============================================================

import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../constants/theme';

const Loader = ({ message = 'Loading TaskFlow...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <View style={styles.fullScreenContainer}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>✅ TaskFlow</Text>
        </View>
        <ActivityIndicator size="large" color={COLORS.accentYellow} style={styles.spinner} />
        <Text style={styles.messageText}>{message}</Text>
      </View>
    );
  }

  return (
    <View style={styles.inlineContainer}>
      <ActivityIndicator size="medium" color={COLORS.primary} />
      <Text style={styles.inlineText}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.cardDark,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
    marginBottom: 24,
  },
  logoText: {
    color: COLORS.accentYellow,
    fontSize: SIZES.title,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  spinner: {
    marginVertical: 16,
  },
  messageText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.base,
    fontFamily: FONTS.regular,
    marginTop: 8,
  },
  inlineContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  inlineText: {
    color: COLORS.textMuted,
    fontSize: SIZES.sm,
    fontFamily: FONTS.regular,
  },
});

export default Loader;
