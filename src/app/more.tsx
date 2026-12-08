import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, ScreenShell, SectionTitle, StatusBadge } from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';

const MENU_SECTIONS: {
  title: string;
  items: {
    label: string;
    desc: string;
    route:
      | '/admin'
      | '/drivers'
      | '/trips'
      | '/geofences'
      | '/reports'
      | '/maintenance'
      | '/fuel'
      | '/devices'
      | '/settings';
    icon: keyof typeof Ionicons.glyphMap;
  }[];
}[] = [
  {
    title: 'Administration',
    items: [
      {
        label: 'Admin Portal & Users',
        desc: 'Manage accounts, roles, approvals & system controls',
        route: '/admin',
        icon: 'shield-checkmark-outline',
      },
      {
        label: 'Settings & Server Sync',
        desc: 'Configure Django backend URL, theme & account',
        route: '/settings',
        icon: 'settings-outline',
      },
    ],
  },
  {
    title: 'Fleet Operations',
    items: [
      {
        label: 'Drivers',
        desc: 'Driver roster, approvals & assigned vehicles',
        route: '/drivers',
        icon: 'people-outline',
      },
      {
        label: 'Trips & Routes',
        desc: 'Trip history, max/avg speed & distance',
        route: '/trips',
        icon: 'git-branch-outline',
      },
      {
        label: 'Geofences',
        desc: 'Circular zones, entry/exit monitoring',
        route: '/geofences',
        icon: 'scan-circle-outline',
      },
    ],
  },
  {
    title: 'Diagnostics & Analytics',
    items: [
      {
        label: 'Reports & Export',
        desc: 'Fleet telemetry analytics & summary alerts',
        route: '/reports',
        icon: 'bar-chart-outline',
      },
      {
        label: 'Maintenance',
        desc: 'Service schedules, overdue & completed logs',
        route: '/maintenance',
        icon: 'build-outline',
      },
      {
        label: 'Fuel Monitoring',
        desc: 'Live fuel percentages & low-fuel thresholds',
        route: '/fuel',
        icon: 'water-outline',
      },
      {
        label: 'Device Management',
        desc: 'Teltonika FMB920 IMEI, GSM, battery & odometer',
        route: '/devices',
        icon: 'hardware-chip-outline',
      },
    ],
  },
];

export default function MoreMenuScreen() {
  const { colors, session, signOut } = useTracker();

  return (
    <ScreenShell title="Tracker Menu" subtitle="All T25 / TraceX Modules">
      <Card>
        <View style={styles.profileRow}>
          <View style={[styles.avatar, { backgroundColor: `${colors.accent}25` }]}>
            <Ionicons name="person" size={22} color={colors.accent} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>
              {session?.fullName || 'Fleet User'}
            </Text>
            <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
              @{session?.username} • {session?.email}
            </Text>
          </View>
          <StatusBadge
            label={(session?.role || 'driver').toUpperCase()}
            tone={session?.role === 'admin' ? 'accent' : 'info'}
          />
        </View>
      </Card>

      {MENU_SECTIONS.map((sec) => (
        <View key={sec.title} style={styles.sectionWrap}>
          <SectionTitle title={sec.title} />
          <Card style={styles.menuCard}>
            {sec.items.map((item, idx) => (
              <Pressable
                key={item.route}
                onPress={() => router.push(item.route)}
                style={[
                  styles.menuRow,
                  idx < sec.items.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  },
                ]}>
                <View style={[styles.menuIcon, { backgroundColor: colors.backgroundElevated }]}>
                  <Ionicons name={item.icon} size={19} color={colors.primary} />
                </View>
                <View style={styles.menuText}>
                  <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                  <Text style={[styles.menuDesc, { color: colors.textSecondary }]}>
                    {item.desc}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Pressable>
            ))}
          </Card>
        </View>
      ))}

      <Pressable
        onPress={signOut}
        style={[
          styles.logoutBtn,
          { backgroundColor: `${colors.danger}1A`, borderColor: `${colors.danger}44` },
        ]}>
        <Ionicons name="log-out-outline" size={18} color={colors.danger} />
        <Text style={[styles.logoutText, { color: colors.danger }]}>Sign Out of TraceX</Text>
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontSize: 15,
    fontWeight: '700',
  },
  profileEmail: {
    fontSize: 12,
  },
  sectionWrap: {
    gap: 8,
  },
  menuCard: {
    padding: 0,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    flex: 1,
    gap: 2,
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  menuDesc: {
    fontSize: 12,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 4,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
