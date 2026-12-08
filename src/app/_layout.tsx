import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import LoginScreen from '@/app/login';
import AppTabs from '@/components/app-tabs';
import SlideDrawer, { DockedSidebar } from '@/components/slide-drawer';
import { TrackerProvider, useTracker } from '@/context/TrackerContext';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isHydrated, session, themeMode, colors } = useTracker();

  useEffect(() => {
    if (isHydrated) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isHydrated]);

  return (
    <ThemeProvider value={themeMode === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <View style={styles.appRow}>
        {session && <DockedSidebar />}
        <View style={styles.appMain}>
          <AppTabs />
        </View>
      </View>
      {session && <SlideDrawer />}
      {isHydrated && !session && (
        <View style={styles.overlay}>
          <LoginScreen />
        </View>
      )}
      {!isHydrated && (
        <View style={[styles.overlay, { backgroundColor: colors.background }]}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      )}
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <TrackerProvider>
      <RootNavigator />
    </TrackerProvider>
  );
}

const styles = StyleSheet.create({
  appRow: {
    flex: 1,
    flexDirection: 'row',
  },
  appMain: {
    flex: 1,
    minWidth: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 999,
  },
});
