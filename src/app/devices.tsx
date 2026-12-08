import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Card,
  EmptyState,
  KpiTile,
  ScreenShell,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';

export default function DeviceManagementScreen() {
  const { colors, devices, testVehiclePing } = useTracker();

  const online = devices.filter((d) => d.is_online).length;
  const offline = devices.length - online;

  return (
    <ScreenShell
      title="Device Management"
      subtitle="Live Teltonika FMB920 hardware & SIM telemetry">
      <View style={styles.kpiRow}>
        <KpiTile label="Total Trackers" value={devices.length} icon="hardware-chip" tone="primary" />
        <KpiTile label="Online" value={online} icon="radio" tone="accent" />
        <KpiTile label="Offline" value={offline} icon="cloud-offline" tone="danger" />
      </View>

      <View style={styles.bodyActionRow}>
        <Text style={[styles.sectionHeading, { color: colors.text }]}>
          Registered Teltonika Devices
        </Text>
        <Pressable
          onPress={() => router.push('/vehicles')}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}>
          <Ionicons name="add" size={16} color="#ffffff" />
          <Text style={styles.addBtnText}>Add Tracker</Text>
        </Pressable>
      </View>

      {devices.length === 0 ? (
        <EmptyState
          icon="hardware-chip-outline"
          title="No FMB920 Devices"
          message="Sync with your Django tracker server to inspect device telemetry."
        />
      ) : null}

      {devices.map((d) => (
        <Card key={d.id}>
          <View style={styles.row}>
            <View>
              <Text style={[styles.plate, { color: colors.text }]}>{d.plate_number}</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                {d.name || 'Teltonika FMB920'} • IMEI: {d.imei}
              </Text>
            </View>
            <StatusBadge
              label={d.is_online ? 'Online' : 'Offline'}
              tone={d.is_online ? 'success' : 'muted'}
            />
          </View>

          <View style={styles.specGrid}>
            <Text style={[styles.spec, { color: colors.textSecondary }]}>
              Satellites: <Text style={{ color: colors.text, fontWeight: '700' }}>{d.satellites}</Text>
            </Text>
            <Text style={[styles.spec, { color: colors.textSecondary }]}>
              Battery / Ext:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {d.battery_voltage ?? '--'} V / {d.external_voltage ?? '--'} V
              </Text>
            </Text>
            <Text style={[styles.spec, { color: colors.textSecondary }]}>
              GSM Signal:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>{d.gsm_signal ?? '--'}</Text>
            </Text>
            <Text style={[styles.spec, { color: colors.textSecondary }]}>
              Odometer:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {d.odometer_km != null ? `${d.odometer_km} km` : '--'}
              </Text>
            </Text>
          </View>

          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Text style={[styles.seen, { color: colors.textMuted }]}>
              Last Seen: {d.last_seen_ago}
            </Text>
            <View style={styles.btnRow}>
              <Pressable
                onPress={() => router.push('/vehicles')}
                style={[styles.pingBtn, { backgroundColor: `${colors.accent}20` }]}>
                <Ionicons name="create-outline" size={14} color={colors.accent} />
                <Text style={[styles.pingText, { color: colors.accent }]}>Edit</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  const msg = await testVehiclePing(d.id);
                  Alert.alert('FMB920 Test Ping', msg);
                }}
                style={[styles.pingBtn, { backgroundColor: `${colors.primary}20` }]}>
                <Ionicons name="pulse" size={14} color={colors.primary} />
                <Text style={[styles.pingText, { color: colors.primary }]}>Test Ping</Text>
              </Pressable>
            </View>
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
    gap: 10,
  },
  sectionHeading: { fontSize: 15, fontWeight: '700' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  plate: { fontSize: 15, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 2 },
  specGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  spec: { fontSize: 12 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  seen: { fontSize: 12 },
  btnRow: { flexDirection: 'row', gap: 8 },
  pingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pingText: { fontSize: 12, fontWeight: '700' },
});
