// ============================================================
// mobile/src/screens/LoginScreen.js — Styled Mobile Login Screen
// ============================================================

import React, { useState } from "react";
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
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { COLORS, FONTS, SIZES, SHADOWS } from "../constants/theme";

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // const handleLogin = async () => {
  //   if (!email.trim() || !password) {
  //     setError('Please enter both email and password.');
  //     return;
  //   }

  //   setSubmitting(true);
  //   setError('');

  //   const res = await login(email.trim(), password);
  //   setSubmitting(false);

  //   if (!res.success) {
  //     setError(res.error);
  //   }
  // };

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setSubmitting(true);
    setError("");

    const res = await login(email.trim(), password);

    if (!res.success) {
      setSubmitting(false); // ← only runs on failure now
      setError(res.error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.cardContainer}>
          {/* Logo Badge */}
          <View style={styles.logoBadge}>
            <Text style={styles.logoIcon}>✅</Text>
            <Text style={styles.logoTitle}>TaskFlow</Text>
          </View>

          <Text style={styles.welcomeText}>Welcome back</Text>
          <Text style={styles.subtitleText}>
            Sign in to your task workspace
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          {/* Form */}
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={COLORS.textMuted}
            value={email}
            onChangeText={(txt) => {
              setEmail(txt);
              setError("");
            }}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordWrapper}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Enter password"
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={(txt) => {
                setPassword(txt);
                setError("");
              }}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowPassword((prev) => !prev)}
            >
              <Text style={styles.eyeText}>{showPassword ? "🙈" : "👁️"}</Text>
            </TouchableOpacity>
          </View>

          {/* Login Button */}
          <TouchableOpacity
            style={styles.loginBtn}
            onPress={handleLogin}
            disabled={submitting}
            activeOpacity={0.8}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.textDark} size="small" />
            ) : (
              <Text style={styles.loginBtnText}>→ Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Register Link */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text style={styles.registerLink}>Create one free →</Text>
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
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  cardContainer: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: COLORS.cardDark,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
    ...SHADOWS.card,
  },
  logoBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 16,
  },
  logoIcon: {
    fontSize: 28,
  },
  logoTitle: {
    color: COLORS.accentYellow,
    fontSize: SIZES.title,
    fontWeight: "bold",
    fontFamily: FONTS.bold,
  },
  welcomeText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.xxl,
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: FONTS.bold,
  },
  subtitleText: {
    color: COLORS.textMuted,
    fontSize: SIZES.sm,
    textAlign: "center",
    marginBottom: 20,
    fontFamily: FONTS.regular,
  },
  errorBox: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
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
    position: "relative",
    justifyContent: "center",
  },
  passwordInput: {
    paddingRight: 48,
  },
  eyeBtn: {
    position: "absolute",
    right: 14,
    padding: 6,
  },
  eyeText: {
    fontSize: 16,
  },
  loginBtn: {
    backgroundColor: COLORS.accentYellow,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 20,
    ...SHADOWS.yellowGlow,
  },
  loginBtnText: {
    color: COLORS.textDark,
    fontSize: SIZES.base,
    fontWeight: "bold",
    fontFamily: FONTS.bold,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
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
  registerLink: {
    color: COLORS.accentLime,
    fontSize: SIZES.xs,
    fontWeight: "bold",
    fontFamily: FONTS.bold,
  },
});

export default LoginScreen;
