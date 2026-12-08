import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Image, StyleSheet, Text, View } from 'react-native';

import LoginScreen from '@/app/login';
import SlideDrawer, { DockedSidebar } from '@/components/slide-drawer';
import { TrackerProvider, useTracker } from '@/context/TrackerContext';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isHydrated, session, themeMode, colors } = useTracker();
  const [minDelayDone, setMinDelayDone] = useState(false);
  const [splashVisible, setSplashVisible] = useState(true);

  const [logoScale] = useState(() => new Animated.Value(0.86));
  const [splashOpacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.spring(logoScale, {
      toValue: 1,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      setMinDelayDone(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, [logoScale]);

  useEffect(() => {
    if (!isHydrated) return;
    SplashScreen.hideAsync().catch(() => {});
  }, [isHydrated]);

  useEffect(() => {
    if (!isHydrated || !minDelayDone) return;
    Animated.timing(splashOpacity, {
      toValue: 0,
      duration: 320,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setSplashVisible(false);
    });
  }, [isHydrated, minDelayDone, splashOpacity]);

  return (
    <ThemeProvider value={themeMode === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <View style={styles.appRow}>
        {session && <DockedSidebar />}
        <View style={styles.appMain}>
          <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
        </View>
      </View>
      {session && <SlideDrawer />}
      {isHydrated && !session && !splashVisible && (
        <View style={styles.overlay}>
          <LoginScreen />
        </View>
      )}
      {splashVisible && (
        <Animated.View
          style={[
            styles.overlay,
            styles.splashOverlay,
            { opacity: splashOpacity },
          ]}>
          <Animated.View
            style={[
              styles.splashLogoWrap,
              { transform: [{ scale: logoScale }] },
            ]}>
            <Image
              source={require('@/assets/images/tracex-logo.png')}
              style={styles.splashLogo}
            />
          </Animated.View>
          <View style={styles.splashTextBlock}>
            <Text style={styles.splashTitle}>TraceX</Text>
            <Text style={styles.splashSubtitle}>GPS &amp; Fleet Intelligence</Text>
          </View>
          <View style={styles.splashLoader}>
            <ActivityIndicator size="small" color={colors.accent} />
            <Text style={styles.splashStatus}>Initializing Fleet Portal...</Text>
          </View>
        </Animated.View>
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
  splashOverlay: {
    backgroundColor: '#0a1220',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
  },
  splashLogoWrap: {
    padding: 8,
    borderRadius: 34,
    borderWidth: 1,
    borderColor: 'rgba(32, 201, 151, 0.35)',
    backgroundColor: 'rgba(17, 25, 42, 0.9)',
  },
  splashLogo: {
    width: 136,
    height: 136,
    borderRadius: 26,
  },
  splashTextBlock: {
    alignItems: 'center',
    gap: 4,
  },
  splashTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 1.2,
  },
  splashSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#20c997',
    letterSpacing: 0.6,
  },
  splashLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  splashStatus: {
    fontSize: 12,
    color: '#94a3b8',
  },
});
