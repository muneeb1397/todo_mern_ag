// ============================================================
// mobile/src/navigation/AppNavigator.js — App Screen Switcher
// ============================================================

import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import Loader from '../components/Loader';
import { COLORS } from '../constants/theme';

const AppNavigator = () => {
  const { user, loading } = useAuth();
  const [currentAuthScreen, setCurrentAuthScreen] = useState('Login');

  if (loading) {
    return <Loader fullScreen message="Loading TaskFlow Mobile..." />;
  }

  // Authenticated State -> Dashboard
  if (user) {
    return <HomeScreen />;
  }

  // Unauthenticated State -> Switch between Login & Register
  const navigationHelper = {
    navigate: (screenName) => setCurrentAuthScreen(screenName),
  };

  return (
    <View style={styles.container}>
      {currentAuthScreen === 'Register' ? (
        <RegisterScreen navigation={navigationHelper} />
      ) : (
        <LoginScreen navigation={navigationHelper} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
});

export default AppNavigator;
