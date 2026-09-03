// ============================================================
// mobile/src/components/Navbar.js — Mobile Top Navigation Header
// ============================================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';

const Navbar = () => {
  const { user, logout } = useAuth();
  const firstName = user?.name ? user.name.split(' ')[0] : 'User';

  return (
    <View style={styles.headerContainer}>
      <View style={styles.leftSection}>
        <View style={styles.avatarBadge}>
          <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
        </View>
        <View>
          <Text style={styles.greetingText}>Welcome back 👋</Text>
          <Text style={styles.userNameText}>{user?.name || 'TaskFlow User'}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={logout}
        activeOpacity={0.7}
        accessibilityLabel="Log out"
      >
        <Text style={styles.logoutBtnText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: COLORS.cardDark,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderDark,
    ...SHADOWS.card,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primaryGlow,
    borderWidth: 2,
    borderColor: COLORS.accentLime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.accentYellow,
    fontSize: SIZES.lg,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  greetingText: {
    color: COLORS.textMuted,
    fontSize: SIZES.xs,
    fontFamily: FONTS.regular,
  },
  userNameText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.base,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  logoutBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  logoutBtnText: {
    color: COLORS.danger,
    fontSize: SIZES.sm,
    fontWeight: '600',
    fontFamily: FONTS.semiBold,
  },
});

export default Navbar;
