// ============================================================
// mobile/src/constants/theme.js — Design System & Color Palette
// ============================================================
//
// THEME PALETTE: Emerald & Lime Greens paired with Electric Yellows & Gold
// High contrast, modern dark mode with glowing accents.
// ============================================================

export const COLORS = {
  // Brand Greens
  primary: '#10B981',         // Emerald Green — Primary action buttons & headers
  primaryDark: '#059669',     // Darker Emerald for active/pressed states
  primaryLight: '#34D399',    // Soft Mint for highlights
  primaryGlow: 'rgba(16, 185, 129, 0.25)',

  // Brand Yellows & Limes
  accentLime: '#84CC16',      // Vibrant Lime Green for status & completed badges
  accentYellow: '#FACC15',    // Electric Yellow — Urgent priorities, warning badges
  goldYellow: '#EAB308',      // Deep Amber Gold — Starred tasks & primary highlights
  yellowGlow: 'rgba(250, 204, 21, 0.25)',

  // Priority Specific Palette
  priorityLow: '#34D399',     // Mint Green
  priorityMedium: '#84CC16',  // Bright Lime
  priorityHigh: '#EAB308',    // Deep Gold Yellow
  priorityUrgent: '#EF4444',  // Coral Red with Yellow accent border

  // Background Surfaces (Deep Pine Forest Dark Mode)
  bgDark: '#0A1913',          // Deepest background
  cardDark: '#12241C',        // Elevation Surface
  cardDarkHover: '#1A3328',   // Slightly lighter Pine surface
  inputDark: '#182E24',       // Input field background
  borderDark: 'rgba(134, 239, 172, 0.15)', // Muted Sage Green Border
  borderFocus: '#10B981',

  // Typography Colors
  textPrimary: '#F0FDF4',     // Mint White (High contrast)
  textSecondary: '#A7F3D0',   // Light Sage
  textMuted: '#6EE7B7',       // Soft Muted Sage
  textDark: '#022C22',        // Text on bright yellow/green buttons

  // Alerts & Status
  success: '#10B981',
  warning: '#FACC15',
  danger: '#EF4444',
  info: '#38BDF8',
};

export const FONTS = {
  // Custom Outfit Google Font stack with system fallbacks
  bold: 'Outfit_700Bold',
  semiBold: 'Outfit_600SemiBold',
  regular: 'Outfit_400Regular',
  light: 'Outfit_300Light',
};

export const SIZES = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  title: 28,
  hero: 34,
};

export const SHADOWS = {
  greenGlow: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  yellowGlow: {
    shadowColor: '#FACC15',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
};
