import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  BreakdownCard,
  Card,
  EmptyState,
  KpiTile,
  ScreenShell,
  SearchBar,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';

export default function TripsScreen() {
  const { colors, trips } = useTracker();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return trips;
    return trips.filter(
      (t) =>
        t.plate_number.toLowerCase().includes(q) ||
        t.driver.toLowerCase().includes(q) ||
        t.status.toLowerCase().includes(q)
    );
  }, [search, trips]);

  const activeTrips = trips.filter((t) => t.status === 'Active').length;
  const totalDistance = trips.reduce((acc, t) => acc + t.distance_km, 0).toFixed(1);
  const avgFleetSpeed =
    trips.length > 0
      ? (trips.reduce((acc, t) => acc + t.avg_speed, 0) / trips.length).toFixed(1)
      : '0.0';

  return (
    <ScreenShell title="Trips & Routes" subtitle="Telemetry-derived trip summaries" showBack>
      <View style={styles.kpiRow}>
        <KpiTile label="Total Trips" value={trips.length} icon="git-branch" tone="primary" />
        <KpiTile label="Active Trips" value={activeTrips} icon="navigate" tone="accent" />
        <KpiTile label="Distance" value={`${totalDistance} km`} icon="map" tone="success" />
        <KpiTile label="Avg Speed" value={`${avgFleetSpeed} km/h`} icon="speedometer" tone="warning" />
      </View>

      <BreakdownCard
        title="Trip Status Breakdown"
        total={trips.length}
        rows={[
          { label: 'Active Trips', count: activeTrips, color: colors.accent },
          { label: 'Completed Trips', count: trips.length - activeTrips, color: colors.primary },
        ]}
      />

      <SearchBar value={search} onChangeText={setSearch} placeholder="Search plate or driver..." />

      {filtered.length === 0 ? (
        <EmptyState
          icon="git-branch-outline"
          title="No Trips Recorded"
          message="No telemetry trips available from the tracker server yet."
        />
      ) : null}

      {filtered.map((t) => (
        <Card key={t.vehicle_id}>
          <View style={styles.row}>
            <View>
              <Text style={[styles.plate, { color: colors.text }]}>{t.plate_number}</Text>
              <Text style={[styles.driver, { color: colors.textSecondary }]}>
                Driver: {t.driver} • {t.points_count} AVL points
              </Text>
            </View>
            <StatusBadge
              label={t.status.toUpperCase()}
              tone={t.status === 'Active' ? 'accent' : 'info'}
            />
          </View>

          <View style={styles.statsGrid}>
            <Text style={[styles.stat, { color: colors.textSecondary }]}>
              Distance: <Text style={{ color: colors.text, fontWeight: '700' }}>{t.distance_km} km</Text>
            </Text>
            <Text style={[styles.stat, { color: colors.textSecondary }]}>
              Duration: <Text style={{ color: colors.text, fontWeight: '700' }}>{t.duration_mins} min</Text>
            </Text>
            <Text style={[styles.stat, { color: colors.textSecondary }]}>
              Avg Speed: <Text style={{ color: colors.text, fontWeight: '700' }}>{t.avg_speed} km/h</Text>
            </Text>
            <Text style={[styles.stat, { color: colors.textSecondary }]}>
              Max Speed: <Text style={{ color: colors.warning, fontWeight: '700' }}>{t.max_speed} km/h</Text>
            </Text>
          </View>

          <View style={[styles.coordsBox, { backgroundColor: colors.backgroundElevated }]}>
            <Text style={[styles.coordText, { color: colors.textSecondary }]}>
              Start: {t.start_coords}
            </Text>
            <Text style={[styles.coordText, { color: colors.textSecondary }]}>
              End: {t.end_coords}
            </Text>
          </View>
        </Card>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  plate: { fontSize: 16, fontWeight: '800' },
  driver: { fontSize: 12, marginTop: 2 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: { fontSize: 12 },
  coordsBox: { padding: 10, borderRadius: 8, gap: 3 },
  coordText: { fontSize: 11, fontFamily: 'monospace' },
});
