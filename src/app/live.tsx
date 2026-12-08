import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  BreakdownCard,
  Card,
  EmptyState,
  KpiTile,
  ScreenShell,
  SearchBar,
  SectionTitle,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';

export default function LiveTrackingScreen() {
  const { colors, vehicles, geofences, testVehiclePing } = useTracker();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'moving' | 'offline'>('all');
  const [selectedId, setSelectedId] = useState<number | null>(vehicles[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return vehicles.filter((v) => {
      if (statusFilter === 'online' && !v.is_online) return false;
      if (statusFilter === 'offline' && v.is_online) return false;
      if (statusFilter === 'moving' && !(v.is_online && v.speed > 0)) return false;
      if (!q) return true;
      return (
        v.plate_number.toLowerCase().includes(q) ||
        v.driver.toLowerCase().includes(q) ||
        v.location_name.toLowerCase().includes(q) ||
        v.imei.includes(q)
      );
    });
  }, [search, statusFilter, vehicles]);

  const selectedVehicle =
    vehicles.find((v) => v.id === selectedId) ?? filtered[0] ?? vehicles[0];

  const handlePing = async (id: number) => {
    const msg = await testVehiclePing(id);
    Alert.alert('FMB920 Telemetry Ping', msg);
  };

  const onlineCount = vehicles.filter((v) => v.is_online).length;
  const movingCount = vehicles.filter((v) => v.is_online && v.speed > 0).length;
  const offlineCount = vehicles.length - onlineCount;

  return (
    <ScreenShell
      title="Live Tracking"
      subtitle="Teltonika FMB920 Real-Time Telemetry">
      <View style={styles.kpiGrid}>
        <KpiTile label="Online" value={onlineCount} icon="radio" tone="accent" />
        <KpiTile label="Moving" value={movingCount} icon="navigate" tone="primary" />
        <KpiTile label="Offline" value={offlineCount} icon="cloud-offline" tone="danger" />
        <KpiTile
          label="Active Zones"
          value={geofences.filter((g) => g.is_active).length}
          icon="scan-circle"
          tone="success"
        />
      </View>

      <BreakdownCard
        title="Live Fleet Telemetry Status"
        total={vehicles.length}
        rows={[
          { label: 'Moving', count: movingCount, color: colors.accent },
          { label: 'Online Idle', count: Math.max(0, onlineCount - movingCount), color: colors.primary },
          { label: 'Offline', count: offlineCount, color: colors.danger },
        ]}
      />
      {/* Interactive Radar / Map Canvas */}
      <Card style={styles.mapCard}>
        <View style={styles.mapHeader}>
          <Text style={[styles.mapTitle, { color: colors.text }]}>
            Live Fleet Radar ({vehicles.filter((v) => v.is_online).length}/{vehicles.length} Online)
          </Text>
          <StatusBadge label={`${geofences.filter((g) => g.is_active).length} ZONES`} tone="accent" />
        </View>

        <View
          style={[
            styles.radarCanvas,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}>
          {/* Grid rings */}
          <View style={[styles.ringOuter, { borderColor: `${colors.accent}33` }]} />
          <View style={[styles.ringInner, { borderColor: `${colors.accent}44` }]} />

          {vehicles.map((v, idx) => {
            const isSelected = selectedVehicle?.id === v.id;
            const leftPct = 18 + ((idx * 23) % 66);
            const topPct = 22 + ((idx * 29) % 58);
            const pinColor = !v.is_online
              ? colors.textMuted
              : v.speed > 80
                ? colors.danger
                : v.speed > 0
                  ? colors.accent
                  : colors.primary;

            return (
              <Pressable
                key={v.id}
                onPress={() => setSelectedId(v.id)}
                style={[
                  styles.pinWrap,
                  { left: `${leftPct}%`, top: `${topPct}%` },
                ]}>
                <View
                  style={[
                    styles.pinDot,
                    {
                      backgroundColor: pinColor,
                      borderColor: isSelected ? '#ffffff' : 'transparent',
                      transform: [{ scale: isSelected ? 1.2 : 1 }],
                    },
                  ]}>
                  <Ionicons name="navigate" size={12} color="#0a1220" />
                </View>
                <View style={[styles.pinLabel, { backgroundColor: colors.backgroundElement }]}>
                  <Text style={[styles.pinText, { color: colors.text }]}>
                    {v.plate_number}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {selectedVehicle ? (
          <View style={[styles.selectedBanner, { backgroundColor: colors.backgroundElevated }]}>
            <View style={styles.selectedInfo}>
              <Text style={[styles.selectedPlate, { color: colors.text }]}>
                {selectedVehicle.plate_number} — {selectedVehicle.name}
              </Text>
              <Text style={[styles.selectedCoords, { color: colors.textSecondary }]}>
                {selectedVehicle.location_name} •{' '}
                {selectedVehicle.latitude?.toFixed(5) ?? '--'},{' '}
                {selectedVehicle.longitude?.toFixed(5) ?? '--'}
              </Text>
            </View>
            <Pressable
              onPress={() => handlePing(selectedVehicle.id)}
              style={[styles.pingBtn, { backgroundColor: colors.primary }]}>
              <Ionicons name="pulse" size={14} color="#ffffff" />
              <Text style={styles.pingText}>Test Ping</Text>
            </Pressable>
          </View>
        ) : null}
      </Card>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Filter plate, driver, IMEI, or location..."
      />

      <View style={styles.filterRow}>
        {(['all', 'online', 'moving', 'offline'] as const).map((f) => {
          const active = statusFilter === f;
          return (
            <Pressable
              key={f}
              onPress={() => setStatusFilter(f)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.backgroundElement,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.chipText,
                  { color: active ? '#ffffff' : colors.textSecondary },
                ]}>
                {f.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <SectionTitle title={`Tracked Vehicles (${filtered.length})`} />

      {filtered.length === 0 ? (
        <EmptyState
          icon="locate-outline"
          title="No Live Vehicles"
          message="No tracked vehicles match your filter yet."
        />
      ) : null}

      {filtered.map((v) => (
        <Pressable key={v.id} onPress={() => setSelectedId(v.id)}>
          <Card
            style={
              selectedVehicle?.id === v.id ? { borderColor: colors.accent } : undefined
            }>
            <View style={styles.vHeader}>
              <View>
                <Text style={[styles.vPlate, { color: colors.text }]}>
                  {v.plate_number} • {v.name}
                </Text>
                <Text style={[styles.vDriver, { color: colors.textSecondary }]}>
                  Driver: {v.driver} • IMEI: {v.imei}
                </Text>
              </View>
              <StatusBadge
                label={v.is_online ? 'ONLINE' : 'OFFLINE'}
                tone={v.is_online ? 'success' : 'muted'}
              />
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Ionicons name="speedometer-outline" size={14} color={colors.primary} />
                <Text style={[styles.metricVal, { color: colors.text }]}>{v.speed} km/h</Text>
              </View>
              <View style={styles.metricItem}>
                <Ionicons name="compass-outline" size={14} color={colors.accent} />
                <Text style={[styles.metricVal, { color: colors.text }]}>{v.heading_label}</Text>
              </View>
              <View style={styles.metricItem}>
                <Ionicons name="planet-outline" size={14} color={colors.warning} />
                <Text style={[styles.metricVal, { color: colors.text }]}>{v.satellites} sats</Text>
              </View>
              <View style={styles.metricItem}>
                <Ionicons
                  name="flash-outline"
                  size={14}
                  color={v.ignition ? colors.success : colors.textMuted}
                />
                <Text style={[styles.metricVal, { color: colors.text }]}>
                  {v.ignition ? 'IGN ON' : 'IGN OFF'}
                </Text>
              </View>
            </View>

            <View style={styles.vFooter}>
              <Text style={[styles.vLoc, { color: colors.textSecondary }]} numberOfLines={1}>
                {v.location_name}
              </Text>
              <Text style={[styles.vSeen, { color: colors.textMuted }]}>{v.last_seen_ago}</Text>
            </View>
          </Card>
        </Pressable>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  mapCard: {
    gap: 12,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mapTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  radarCanvas: {
    height: 210,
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
  pinWrap: {
    position: 'absolute',
    alignItems: 'center',
    gap: 3,
  },
  pinDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinLabel: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pinText: {
    fontSize: 10,
    fontWeight: '700',
  },
  selectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 10,
    borderRadius: 10,
  },
  selectedInfo: {
    flex: 1,
    gap: 2,
  },
  selectedPlate: {
    fontSize: 13,
    fontWeight: '700',
  },
  selectedCoords: {
    fontSize: 11,
  },
  pingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  pingText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  vHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  vPlate: {
    fontSize: 15,
    fontWeight: '700',
  },
  vDriver: {
    fontSize: 12,
    marginTop: 2,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 4,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricVal: {
    fontSize: 12,
    fontWeight: '600',
  },
  vFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  vLoc: {
    fontSize: 12,
    flex: 1,
  },
  vSeen: {
    fontSize: 11,
  },
});
