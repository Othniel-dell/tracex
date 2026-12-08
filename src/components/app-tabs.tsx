import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, useWindowDimensions } from 'react-native';

import { WIDE_SIDEBAR_BREAKPOINT } from '@/components/slide-drawer';
import { useTracker } from '@/context/TrackerContext';

const HIDDEN_ROUTES = [
  'more',
  'login',
  'admin',
  'drivers',
  'trips',
  'geofences',
  'reports',
  'maintenance',
  'fuel',
  'devices',
  'settings',
] as const;

export default function AppTabs() {
  const { colors, unresolvedAlertCount } = useTracker();
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_SIDEBAR_BREAKPOINT;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: isWide
          ? { display: 'none' }
          : {
              backgroundColor: colors.backgroundElement,
              borderTopColor: colors.border,
              borderTopWidth: 1,
              height: Platform.OS === 'ios' ? 84 : 64,
              paddingBottom: Platform.OS === 'ios' ? 24 : 8,
              paddingTop: 6,
            },
        tabBarItemStyle: {
          borderRadius: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pie-chart-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="live"
        options={{
          title: 'Live Map',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="location-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="vehicles"
        options={{
          title: 'Vehicles',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="car-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
          tabBarBadge: unresolvedAlertCount > 0 ? unresolvedAlertCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.danger,
            color: '#ffffff',
            fontSize: 10,
            fontWeight: '700',
          },
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="notifications-outline" size={size} color={color as string} />
          ),
        }}
      />

      {HIDDEN_ROUTES.map((route) => (
        <Tabs.Screen
          key={route}
          name={route}
          options={{
            href: null,
            tabBarStyle: route === 'login' ? { display: 'none' } : undefined,
          }}
        />
      ))}
    </Tabs>
  );
}
