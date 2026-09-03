// ============================================================
// mobile/src/screens/RegisterScreen.js — Styled Mobile Account Creation Screen
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';

const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name.trim()) return setError('Name is required');
    if (!email.trim()) return setError('Email is required');
    if (password.length < 6) return setError('Password must be at least 6 characters');
    if (password !== confirmPassword) return setError('Passwords do not match');

    setSubmitting(true);
    setError('');

    const res = await register(name.trim(), email.trim(), password);
    setSubmitting(false);

    if (!res.success) {
      setError(res.error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.cardContainer}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoIcon}>✅</Text>
            <Text style={styles.logoTitle}>TaskFlow</Text>
          </View>

          <Text style={styles.welcomeText}>Create Account</Text>
          <Text style={styles.subtitleText}>Join and organize your tasks easily</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          {/* Full Name */}
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="John Doe"
            placeholderTextColor={COLORS.textMuted}
            value={name}
            onChangeText={(txt) => {
              setName(txt);
              setError('');
            }}
          />

          {/* Email */}
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={COLORS.textMuted}
            value={email}
            onChangeText={(txt) => {
              setEmail(txt);
              setError('');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {/* Password */}
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordWrapper}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Min. 6 chars"
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={(txt) => {
                setPassword(txt);
                setError('');
              }}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowPassword((prev) => !prev)}
            >
              <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          {/* Confirm Password */}
          <Text style={styles.label}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Repeat password"
            placeholderTextColor={COLORS.textMuted}
            value={confirmPassword}
            onChangeText={(txt) => {
              setConfirmPassword(txt);
              setError('');
            }}
            secureTextEntry={!showPassword}
          />

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.registerBtn}
            onPress={handleRegister}
            disabled={submitting}
            activeOpacity={0.8}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.textDark} size="small" />
            ) : (
              <Text style={styles.registerBtnText}>🚀 Create Free Account</Text>
            )}
          </TouchableOpacity>

          {/* Login Navigation Link */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Sign in →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.cardDark,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
    ...SHADOWS.card,
  },
  logoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  logoIcon: {
    fontSize: 28,
  },
  logoTitle: {
    color: COLORS.accentYellow,
    fontSize: SIZES.title,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  welcomeText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.xxl,
    fontWeight: 'bold',
    textAlign: 'center',
    fontFamily: FONTS.bold,
  },
  subtitleText: {
    color: COLORS.textMuted,
    fontSize: SIZES.sm,
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: FONTS.regular,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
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
    marginTop: 8,
  },
  input: {
    backgroundColor: COLORS.inputDark,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: SIZES.sm,
    fontFamily: FONTS.regular,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
  },
  passwordWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  passwordInput: {
    paddingRight: 48,
  },
  eyeBtn: {
    position: 'absolute',
    right: 14,
    padding: 6,
  },
  eyeText: {
    fontSize: 16,
  },
  registerBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
    ...SHADOWS.greenGlow,
  },
  registerBtnText: {
    color: COLORS.textDark,
    fontSize: SIZES.base,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDark,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: SIZES.xs,
    fontFamily: FONTS.regular,
  },
  loginLink: {
    color: COLORS.accentYellow,
    fontSize: SIZES.xs,
    fontWeight: 'bold',
    fontFamily: FONTS.bold,
  },
});

export default RegisterScreen;
