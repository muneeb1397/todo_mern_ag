// ============================================================
// mobile/App.js — Root React Native Application Entry
// ============================================================

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Outfit_300Light,
  Outfit_400Regular,
  Outfit_600SemiBold,
  Outfit_700Bold,
} from '@expo-google-fonts/outfit';

import { AuthProvider } from './src/context/AuthContext';
import { TodoProvider } from './src/context/TodoContext';
import AppNavigator from './src/navigation/AppNavigator';
import Loader from './src/components/Loader';
import { COLORS } from './src/constants/theme';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
  Outfit_300Light,
  Outfit_400Regular,
  Outfit_600SemiBold,
  Outfit_700Bold,
});

if (fontError) {
  return <Loader fullScreen message={`Font error: ${fontError.message}`} />;
}

if (!fontsLoaded) {
  return <Loader fullScreen message="Loading Outfit Custom Fonts..." />;
}

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={COLORS.bgDark} />
      <AuthProvider>
        <TodoProvider>
          <AppNavigator />
        </TodoProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
