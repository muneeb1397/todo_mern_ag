// ============================================================
// mobile/src/components/Loader.js — Styled Mobile Loading Spinner
// ============================================================

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, FONTS, SIZES } from '../constants/theme';

// Custom spinner using Animated — avoids the ReactProgressBarViewManager
// crash that affects ActivityIndicator in Expo Go with New Architecture.
const Spinner = ({ size = 36, color = COLORS.accentYellow }) => {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      })
    ).start();
  }, [rotation]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <View style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.1)',
        borderTopColor: color,
      }} />
    </Animated.View>
  );
};

const Loader = ({ message = 'Loading TaskFlow...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <View style={styles.fullScreenContainer}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>✅ TaskFlow</Text>
        </View>
        <Spinner size={48} color={COLORS.accentYellow} />
        <Text style={styles.messageText}>{message}</Text>
      </View>
    );
  }

  return (
    <View style={styles.inlineContainer}>
      <Spinner size={20} color={COLORS.primary} />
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
