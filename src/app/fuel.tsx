import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  Card,
  EmptyState,
  ScreenShell,
  SectionTitle,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';

export default function FuelMonitoringScreen() {
  const { colors, vehicles, updateFuelLevel } = useTracker();

  const [selectedVehicleId, setSelectedVehicleId] = useState<number>(vehicles[0]?.id ?? 0);
  const [fuelInput, setFuelInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activeVehicleId = selectedVehicleId || vehicles[0]?.id || 0;

  const handleUpdateFuel = async () => {
    setError(null);
    const val = Number(fuelInput);
    if (!activeVehicleId || Number.isNaN(val) || fuelInput.trim() === '') {
      setError('Enter a valid fuel percentage (0 - 100).');
      return;
    }
    await updateFuelLevel(activeVehicleId, val);
    setFuelInput('');
  };

  return (
    <ScreenShell
      title="Fuel Monitoring & Usage Alerts"
      subtitle="Live fleet fuel levels, estimated consumption, and low-fuel alerts (<= 20%)"
      showBack>
      {/* Inline Log / Update Fuel Level matching web app */}
      <Card>
        <Text style={[styles.sectionHeader, { color: colors.text }]}>
          Log / Update Fuel Level
        </Text>
        {error ? <Text style={{ color: colors.danger, fontSize: 12 }}>{error}</Text> : null}

        {vehicles.length > 0 && (
          <View style={styles.plateChips}>
            {vehicles.map((v) => {
              const active = activeVehicleId === v.id;
              return (
                <Pressable
                  key={v.id}
                  onPress={() => setSelectedVehicleId(v.id)}
                  style={[
                    styles.plateChip,
                    {
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? `${colors.primary}22` : colors.background,
                    },
                  ]}>
                  <Text
                    style={{
                      color: active ? colors.primary : colors.textSecondary,
                      fontSize: 12,
                      fontWeight: '700',
                    }}>
                    {v.plate_number} ({v.imei})
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.inlineRow}>
          <TextInput
            value={fuelInput}
            onChangeText={setFuelInput}
            placeholder="Fuel % (<= 20% triggers alert)"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            style={[
              styles.input,
              styles.flex1,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />
          <Pressable
            onPress={handleUpdateFuel}
            style={[styles.updateBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.updateBtnText}>Update Fuel</Text>
          </Pressable>
        </View>
      </Card>

      <SectionTitle title="Fleet Fuel Levels" />

      {vehicles.length === 0 ? (
        <EmptyState
          icon="water-outline"
          title="No Fuel Telemetry"
          message="Sync with your Django tracker server to monitor fleet fuel levels."
        />
      ) : null}

      {vehicles.map((v) => {
        const level = v.fuel_level;
        const isLow = level != null && level <= 20;
        const estFuelLiters = (v.distance_km * 0.08).toFixed(2);
        const barColor =
          level == null
            ? colors.textMuted
            : isLow
              ? colors.danger
              : level <= 45
                ? colors.warning
                : colors.accent;

        return (
          <Card key={v.id}>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Text style={[styles.plate, { color: colors.text }]}>{v.plate_number}</Text>
                <Text style={[styles.sub, { color: colors.textSecondary }]}>
                  {v.name || 'Teltonika FMB920'} • {v.is_online ? 'Online' : 'Offline'}
                </Text>
              </View>
              <StatusBadge
                label={isLow ? 'Low Fuel' : 'Normal'}
                tone={isLow ? 'danger' : 'success'}
              />
            </View>

            <View style={styles.metricsRow}>
              <Text style={[styles.metricText, { color: colors.textSecondary }]}>
                Est. Fuel Used:{' '}
                <Text style={{ color: colors.text, fontWeight: '700' }}>{estFuelLiters} L</Text>
              </Text>
              <Text style={[styles.metricText, { color: colors.textSecondary }]}>
                Fuel Level:{' '}
                <Text style={{ color: colors.text, fontWeight: '700' }}>
                  {level != null ? `${level}%` : 'N/A'}
                </Text>
              </Text>
              <Text style={[styles.metricText, { color: colors.textMuted }]}>
                {v.last_seen_ago}
              </Text>
            </View>

            <View style={[styles.track, { backgroundColor: colors.backgroundElevated }]}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${level != null ? Math.min(100, Math.max(0, level)) : 0}%`,
                    backgroundColor: barColor,
                  },
                ]}
              />
            </View>
          </Card>
        );
      })}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  sectionHeader: { fontSize: 15, fontWeight: '700' },
  plateChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  plateChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  inlineRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  flex1: { flex: 1 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 44, fontSize: 14 },
  updateBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateBtnText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  plate: { fontSize: 15, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 2 },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricText: { fontSize: 12 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});
