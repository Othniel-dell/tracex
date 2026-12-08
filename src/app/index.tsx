import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Card, ScreenShell } from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';

export default function DashboardScreen() {
  const { colors, session, vehicles, drivers, alerts } = useTracker();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  const totalVehicles = vehicles.length;
  const onlineCount = vehicles.filter((v) => v.is_online).length;
  const offlineCount = totalVehicles - onlineCount;
  const activeTrips = vehicles.filter(
    (v) => v.is_online && (v.ignition || v.speed > 0)
  ).length;

  const onlinePct = totalVehicles > 0 ? Math.round((onlineCount / totalVehicles) * 100) : 0;
  const offlinePct = totalVehicles > 0 ? 100 - onlinePct : 0;

  const vehiclesWithFuel = vehicles.filter((v) => v.fuel_level != null);
  const avgFuel =
    vehiclesWithFuel.length > 0
      ? `${Math.round(
          vehiclesWithFuel.reduce((acc, v) => acc + (v.fuel_level ?? 0), 0) /
            vehiclesWithFuel.length
        )}%`
      : '--';

  const topVehicles = [...vehicles]
    .sort((a, b) => b.distance_km - a.distance_km)
    .slice(0, 4);

  const statCards: {
    label: string;
    value: number;
    sub: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
  }[] = [
    {
      label: 'Total Vehicles',
      value: totalVehicles,
      sub: 'All vehicles in fleet',
      icon: 'car',
      color: colors.primary,
    },
    {
      label: 'Online Vehicles',
      value: onlineCount,
      sub: 'Currently online',
      icon: 'wifi',
      color: colors.success,
    },
    {
      label: 'Offline Vehicles',
      value: offlineCount,
      sub: 'Currently offline',
      icon: 'cloud-offline',
      color: colors.danger,
    },
    {
      label: 'Total Drivers',
      value: drivers.length,
      sub: 'Active drivers',
      icon: 'person',
      color: colors.warning,
    },
    {
      label: 'Active Trips',
      value: activeTrips,
      sub: 'Ongoing trips',
      icon: 'navigate',
      color: colors.accent,
    },
  ];

  return (
    <ScreenShell
      title="Dashboard"
      subtitle={`${session?.fullName || 'Fleet Operator'} • ${
        session?.role === 'admin' ? 'Admin Portal' : 'Driver View'
      }`}>
      {/* Top 5 Stat Cards matching web app stats-row */}
      <View style={styles.statsRow}>
        {statCards.map((s) => (
          <View
            key={s.label}
            style={[
              styles.statCard,
              {
                backgroundColor: colors.backgroundElement,
                borderColor: colors.border,
              },
            ]}>
            <View style={styles.statInfo}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]} numberOfLines={1}>
                {s.label}
              </Text>
              <Text style={[styles.statValue, { color: colors.text }]}>{s.value}</Text>
              <Text style={[styles.statSub, { color: colors.textMuted }]} numberOfLines={1}>
                {s.sub}
              </Text>
            </View>
            <View style={[styles.statIcon, { backgroundColor: `${s.color}20` }]}>
              <Ionicons name={s.icon} size={18} color={s.color} />
            </View>
          </View>
        ))}
      </View>

      {/* Middle Row: Live Tracking Map + Recent Alerts */}
      <View style={[styles.middleRow, isWide && styles.rowTwoCol]}>
        <Card style={isWide ? styles.flex2 : undefined}>
          <View style={styles.cardHeader}>
            <View style={styles.liveTitleRow}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Live Tracking</Text>
              <Text style={[styles.liveBadge, { color: colors.success }]}>● Live</Text>
            </View>
            <Pressable onPress={() => router.push('/live')}>
              <Text style={[styles.viewAll, { color: colors.primary }]}>Full Map</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => router.push('/live')}
            style={[
              styles.mapPreview,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}>
            <View style={[styles.ringOuter, { borderColor: `${colors.accent}33` }]} />
            <View style={[styles.ringInner, { borderColor: `${colors.accent}44` }]} />
            {vehicles.length === 0 ? (
              <Text style={[styles.mapEmptyText, { color: colors.textMuted }]}>
                No live vehicle coordinates yet
              </Text>
            ) : (
              vehicles.slice(0, 6).map((v, idx) => {
                const leftPct = 15 + ((idx * 23) % 68);
                const topPct = 20 + ((idx * 27) % 58);
                const pinColor = !v.is_online
                  ? colors.textMuted
                  : v.speed > 80
                    ? colors.danger
                    : colors.accent;
                return (
                  <View
                    key={v.id}
                    style={[styles.pinWrap, { left: `${leftPct}%`, top: `${topPct}%` }]}>
                    <View style={[styles.pinDot, { backgroundColor: pinColor }]}>
                      <Ionicons name="navigate" size={11} color="#0a1220" />
                    </View>
                    <View
                      style={[styles.pinTag, { backgroundColor: colors.backgroundElement }]}>
                      <Text style={[styles.pinTagText, { color: colors.text }]}>
                        {v.plate_number}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </Pressable>
        </Card>

        <Card style={isWide ? styles.flex1 : undefined}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Recent Alerts</Text>
            <Pressable onPress={() => router.push('/alerts')}>
              <Text style={[styles.viewAll, { color: colors.primary }]}>View All</Text>
            </Pressable>
          </View>

          {alerts.length === 0 ? (
            <View style={styles.alertItem}>
              <View style={[styles.alertIcon, { backgroundColor: `${colors.success}20` }]}>
                <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              </View>
              <View style={styles.alertTextWrap}>
                <Text style={[styles.alertTitle, { color: colors.text }]}>All Clear</Text>
                <Text style={[styles.alertMsg, { color: colors.textSecondary }]}>
                  No active alerts
                </Text>
              </View>
              <Text style={[styles.alertTime, { color: colors.textMuted }]}>--</Text>
            </View>
          ) : (
            alerts.slice(0, 4).map((a) => (
              <View key={a.id} style={styles.alertItem}>
                <View
                  style={[
                    styles.alertIcon,
                    {
                      backgroundColor: a.is_resolved
                        ? `${colors.success}20`
                        : `${colors.danger}20`,
                    },
                  ]}>
                  <Ionicons
                    name={a.is_resolved ? 'checkmark-circle' : 'warning'}
                    size={16}
                    color={a.is_resolved ? colors.success : colors.danger}
                  />
                </View>
                <View style={styles.alertTextWrap}>
                  <Text style={[styles.alertTitle, { color: colors.text }]} numberOfLines={1}>
                    {a.plate_number} • {a.title}
                  </Text>
                  <Text style={[styles.alertMsg, { color: colors.textSecondary }]} numberOfLines={2}>
                    {a.message}
                  </Text>
                </View>
                <Text style={[styles.alertTime, { color: colors.textMuted }]}>{a.time_ago}</Text>
              </View>
            ))
          )}
        </Card>
      </View>

      {/* Bottom Row: Vehicle Status, Fuel Status, Top Vehicles by Distance, Quick Actions */}
      <View style={styles.bottomRow}>
        {/* Vehicle Status */}
        <Card style={styles.bottomCard}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Vehicle Status</Text>
          <View style={[styles.statusTrack, { backgroundColor: colors.backgroundElevated }]}>
            <View
              style={[
                styles.statusFill,
                { width: `${onlinePct}%`, backgroundColor: colors.success },
              ]}
            />
          </View>
          <View style={styles.dataRow}>
            <Text style={[styles.dataLabel, { color: colors.textSecondary }]}>Online</Text>
            <Text style={[styles.dataVal, { color: colors.text }]}>
              {onlineCount} ({onlinePct}%)
            </Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={[styles.dataLabel, { color: colors.textSecondary }]}>Offline</Text>
            <Text style={[styles.dataVal, { color: colors.text }]}>
              {offlineCount} ({offlinePct}%)
            </Text>
          </View>
        </Card>

        {/* Fuel Status */}
        <Card style={[styles.bottomCard, styles.fuelCard]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Fuel Status</Text>
          <View style={styles.fuelCenter}>
            <Text style={[styles.fuelVal, { color: colors.accent }]}>{avgFuel}</Text>
            <Text style={[styles.fuelSub, { color: colors.textMuted }]}>
              Average Fuel Level
            </Text>
          </View>
        </Card>

        {/* Top Vehicles by Distance */}
        <Card style={styles.bottomCard}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Top Vehicles by Distance</Text>
          {topVehicles.length === 0 ? (
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { color: colors.textSecondary }]}>
                No distance data yet
              </Text>
              <Text style={[styles.dataVal, { color: colors.text }]}>0 km</Text>
            </View>
          ) : (
            topVehicles.map((v) => (
              <View key={v.id} style={styles.dataRow}>
                <Text style={[styles.dataLabel, { color: colors.textSecondary }]} numberOfLines={1}>
                  {v.plate_number}
                </Text>
                <Text style={[styles.dataVal, { color: colors.text }]}>
                  {v.distance_km.toFixed(1)} km
                </Text>
              </View>
            ))
          )}
        </Card>

        {/* Quick Actions */}
        <Card style={styles.bottomCard}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Quick Actions</Text>
          <Pressable
            onPress={() => router.push('/vehicles')}
            style={[styles.actionBtn, { backgroundColor: colors.backgroundElevated }]}>
            <Ionicons name="add-circle-outline" size={17} color={colors.primary} />
            <Text style={[styles.actionText, { color: colors.text }]}>Add New Vehicle</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/drivers')}
            style={[styles.actionBtn, { backgroundColor: colors.backgroundElevated }]}>
            <Ionicons name="person-add-outline" size={17} color={colors.success} />
            <Text style={[styles.actionText, { color: colors.text }]}>Add New Driver</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/geofences')}
            style={[styles.actionBtn, { backgroundColor: colors.backgroundElevated }]}>
            <Ionicons name="location-outline" size={17} color={colors.warning} />
            <Text style={[styles.actionText, { color: colors.text }]}>Create Geofence</Text>
          </Pressable>
        </Card>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 150,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  statInfo: {
    flex: 1,
    gap: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  statSub: {
    fontSize: 11,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleRow: {
    gap: 14,
  },
  rowTwoCol: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  flex1: { flex: 1 },
  flex2: { flex: 1.5 },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  liveBadge: {
    fontSize: 12,
    fontWeight: '700',
  },
  viewAll: {
    fontSize: 12,
    fontWeight: '700',
  },
  mapPreview: {
    height: 220,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringOuter: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  ringInner: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1,
  },
  mapEmptyText: {
    fontSize: 12,
  },
  pinWrap: {
    position: 'absolute',
    alignItems: 'center',
    gap: 2,
  },
  pinDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinTag: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
  },
  pinTagText: {
    fontSize: 9,
    fontWeight: '700',
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  alertIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTextWrap: {
    flex: 1,
    gap: 2,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  alertMsg: {
    fontSize: 12,
  },
  alertTime: {
    fontSize: 11,
  },
  bottomRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  bottomCard: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 210,
  },
  fuelCard: {
    justifyContent: 'space-between',
  },
  fuelCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 4,
  },
  fuelVal: {
    fontSize: 32,
    fontWeight: '800',
  },
  fuelSub: {
    fontSize: 12,
  },
  statusTrack: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginVertical: 4,
  },
  statusFill: {
    height: '100%',
    borderRadius: 5,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
  },
  dataLabel: {
    fontSize: 13,
  },
  dataVal: {
    fontSize: 13,
    fontWeight: '700',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
