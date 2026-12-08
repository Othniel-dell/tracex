import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  BreakdownCard,
  Card,
  EmptyState,
  KpiTile,
  ScreenShell,
  SectionTitle,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';

export default function ReportsScreen() {
  const { colors, reports, alerts, generateReportAlert } = useTracker();

  const totalDist = reports.reduce((acc, r) => acc + r.distance_km, 0).toFixed(1);
  const totalRecords = reports.reduce((acc, r) => acc + r.records_count, 0);
  const onlineReports = reports.filter((r) => r.status === 'Online').length;

  return (
    <ScreenShell
      title="Fleet Reports"
      subtitle="Distance, telemetry records & alerts">
      <View style={styles.kpiRow}>
        <KpiTile label="Total Distance" value={`${totalDist} km`} icon="map" tone="primary" />
        <KpiTile label="AVL Records" value={totalRecords} icon="analytics" tone="accent" />
        <KpiTile label="Vehicles" value={reports.length} icon="car" tone="success" />
        <KpiTile label="Total Alerts" value={alerts.length} icon="notifications" tone="warning" />
      </View>

      <BreakdownCard
        title="Fleet Reporting Availability"
        total={reports.length}
        rows={[
          { label: 'Reporting Online', count: onlineReports, color: colors.accent },
          { label: 'Offline / Idle', count: reports.length - onlineReports, color: colors.danger },
        ]}
      />

      <SectionTitle title="Per-Vehicle Telemetry Summary" />

      <View style={styles.bodyActionRow}>
        <Text style={[styles.summarySub, { color: colors.textSecondary }]}>
          {reports.length} vehicle(s) tracked
        </Text>
        <Pressable
          onPress={async () => {
            const msg = await generateReportAlert();
            Alert.alert('Report Summary', msg);
          }}
          style={[styles.genBtn, { backgroundColor: colors.primary }]}>
          <Ionicons name="document-text-outline" size={16} color="#ffffff" />
          <Text style={styles.genText}>Generate Summary</Text>
        </Pressable>
      </View>

      {reports.length === 0 ? (
        <EmptyState
          icon="bar-chart-outline"
          title="No Report Data"
          message="Sync with your Django tracker server to load telemetry analytics."
        />
      ) : null}

      {reports.map((r) => (
        <Card key={r.plate_number}>
          <View style={styles.row}>
            <View>
              <Text style={[styles.plate, { color: colors.text }]}>{r.plate_number}</Text>
              <Text style={[styles.imei, { color: colors.textMuted }]}>IMEI: {r.imei}</Text>
            </View>
            <StatusBadge
              label={r.status.toUpperCase()}
              tone={r.status === 'Online' ? 'success' : 'muted'}
            />
          </View>

          <View style={styles.metrics}>
            <Text style={[styles.metricText, { color: colors.textSecondary }]}>
              Distance:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>{r.distance_km} km</Text>
            </Text>
            <Text style={[styles.metricText, { color: colors.textSecondary }]}>
              Records:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>{r.records_count}</Text>
            </Text>
            <Text style={[styles.metricText, { color: colors.textSecondary }]}>
              Alerts: <Text style={{ color: colors.warning, fontWeight: '700' }}>{r.alerts_count}</Text>
            </Text>
            <Text style={[styles.metricText, { color: colors.textSecondary }]}>
              Speed: <Text style={{ color: colors.text, fontWeight: '700' }}>{r.last_speed} km/h</Text>
            </Text>
          </View>
        </Card>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  bodyActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summarySub: { fontSize: 13, fontWeight: '600' },
  genBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  genText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  plate: { fontSize: 15, fontWeight: '800' },
  imei: { fontSize: 11, fontFamily: 'monospace' },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metricText: { fontSize: 12 },
});
