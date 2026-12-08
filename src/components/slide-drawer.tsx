import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StatusBadge } from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';

const DRAWER_WIDTH = 260;
export const WIDE_SIDEBAR_BREAKPOINT = 960;

const SIDEBAR_ITEMS: {
  label: string;
  route:
    | '/'
    | '/live'
    | '/vehicles'
    | '/drivers'
    | '/trips'
    | '/geofences'
    | '/alerts'
    | '/reports'
    | '/maintenance'
    | '/fuel'
    | '/devices'
    | '/admin'
    | '/settings';
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { label: 'Dashboard', route: '/', icon: 'pie-chart-outline' },
  { label: 'Live Tracking', route: '/live', icon: 'location-outline' },
  { label: 'Vehicles', route: '/vehicles', icon: 'car-outline' },
  { label: 'Drivers', route: '/drivers', icon: 'people-outline' },
  { label: 'Trips', route: '/trips', icon: 'git-branch-outline' },
  { label: 'Geofences', route: '/geofences', icon: 'scan-circle-outline' },
  { label: 'Alerts', route: '/alerts', icon: 'notifications-outline' },
  { label: 'Reports', route: '/reports', icon: 'bar-chart-outline' },
  { label: 'Maintenance', route: '/maintenance', icon: 'build-outline' },
  { label: 'Fuel Monitoring', route: '/fuel', icon: 'water-outline' },
  { label: 'Device Management', route: '/devices', icon: 'hardware-chip-outline' },
  { label: 'Users & Roles', route: '/admin', icon: 'shield-checkmark-outline' },
  { label: 'Settings', route: '/settings', icon: 'settings-outline' },
];

function SidebarContent({ showClose }: { showClose: boolean }) {
  const {
    closeMenu,
    colors,
    session,
    themeMode,
    toggleTheme,
    signOut,
    unresolvedAlertCount,
  } = useTracker();

  const pathname = usePathname();

  const navigateTo = (route: (typeof SIDEBAR_ITEMS)[number]['route']) => {
    if (showClose) closeMenu();
    router.push(route);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={[styles.brandRow, { borderBottomColor: colors.border }]}>
        <View style={styles.brandLeft}>
          <View style={[styles.brandIcon, { backgroundColor: colors.accent }]}>
            <Ionicons name="compass" size={18} color="#0a1220" />
          </View>
          <Text style={[styles.brandText, { color: colors.accent }]}>TraceX Tracker</Text>
        </View>
        {showClose && (
          <Pressable onPress={closeMenu} hitSlop={8}>
            <Ionicons name="close" size={22} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>

      <View style={[styles.userCard, { backgroundColor: colors.backgroundElevated }]}>
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
            {session?.fullName || 'Fleet Operator'}
          </Text>
          <Text style={[styles.userHandle, { color: colors.textSecondary }]} numberOfLines={1}>
            @{session?.username || 'user'}
          </Text>
        </View>
        <StatusBadge
          label={(session?.role || 'driver').toUpperCase()}
          tone={session?.role === 'admin' ? 'accent' : 'info'}
        />
      </View>

      <ScrollView style={styles.menuList} showsVerticalScrollIndicator={false}>
        {SIDEBAR_ITEMS.map((item) => {
          const active =
            item.route === '/'
              ? pathname === '/' || pathname === '/index'
              : pathname === item.route;
          return (
            <Pressable
              key={item.route}
              onPress={() => navigateTo(item.route)}
              style={[styles.menuItem, active && { backgroundColor: colors.primary }]}>
              <Ionicons
                name={item.icon}
                size={18}
                color={active ? '#ffffff' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.menuLabel,
                  { color: active ? '#ffffff' : colors.textSecondary },
                ]}>
                {item.label}
              </Text>
              {item.route === '/alerts' && unresolvedAlertCount > 0 && (
                <View style={[styles.alertBadge, { backgroundColor: colors.danger }]}>
                  <Text style={styles.alertBadgeText}>{unresolvedAlertCount}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Pressable
          onPress={toggleTheme}
          style={[
            styles.themeBtn,
            {
              backgroundColor: colors.backgroundElevated,
              borderColor: colors.border,
            },
          ]}>
          <View style={styles.themeLeft}>
            <Ionicons name="contrast-outline" size={16} color={colors.text} />
            <Text style={[styles.themeText, { color: colors.text }]}>
              {themeMode === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </Text>
          </View>
          <Ionicons
            name={themeMode === 'dark' ? 'sunny-outline' : 'moon-outline'}
            size={16}
            color={colors.accent}
          />
        </Pressable>

        <Pressable
          onPress={async () => {
            if (showClose) closeMenu();
            await signOut();
          }}
          style={styles.logoutRow}>
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text style={[styles.logoutText, { color: colors.danger }]}>Logout</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export function DockedSidebar() {
  const { colors } = useTracker();
  const { width } = useWindowDimensions();
  if (width < WIDE_SIDEBAR_BREAKPOINT) return null;

  return (
    <View
      style={[
        styles.dockedDrawer,
        {
          backgroundColor: colors.backgroundElement,
          borderRightColor: colors.border,
        },
      ]}>
      <SidebarContent showClose={false} />
    </View>
  );
}

export default function SlideDrawer() {
  const { isMenuOpen, closeMenu, colors } = useTracker();
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_SIDEBAR_BREAKPOINT;

  const [rendered, setRendered] = useState(isMenuOpen);
  const [slideAnim] = useState(() => new Animated.Value(-DRAWER_WIDTH));
  const [fadeAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (isWide) return;
    if (isMenuOpen) {
      const t = setTimeout(() => setRendered(true), 0);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
        }),
      ]).start();
      return () => clearTimeout(t);
    }

    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) setRendered(false);
    });
  }, [fadeAnim, isMenuOpen, isWide, slideAnim]);

  if (isWide || (!rendered && !isMenuOpen)) {
    return null;
  }

  return (
    <View style={styles.root} pointerEvents={isMenuOpen ? 'auto' : 'none'}>
      <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
        <Pressable style={styles.backdropPress} onPress={closeMenu} />
      </Animated.View>

      <Animated.View
        style={[
          styles.drawer,
          {
            backgroundColor: colors.backgroundElement,
            borderRightColor: colors.border,
            transform: [{ translateX: slideAnim }],
          },
        ]}>
        <SidebarContent showClose />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 950,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  backdropPress: {
    flex: 1,
  },
  drawer: {
    width: DRAWER_WIDTH,
    height: '100%',
    borderRightWidth: 1,
  },
  dockedDrawer: {
    width: DRAWER_WIDTH,
    height: '100%',
    borderRightWidth: 1,
  },
  safe: {
    flex: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 17,
    fontWeight: '800',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    margin: 12,
    padding: 10,
    borderRadius: 10,
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    fontSize: 13,
    fontWeight: '700',
  },
  userHandle: {
    fontSize: 11,
  },
  menuList: {
    flex: 1,
    paddingHorizontal: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 10,
    marginBottom: 3,
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  alertBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  alertBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  footer: {
    padding: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  themeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  themeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  themeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
