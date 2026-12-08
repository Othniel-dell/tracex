import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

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

export default function AlertsScreen() {
  const { colors, alerts, resolveAlert } = useTracker();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unresolved' | 'resolved' | 'overspeed'>('all');

  const unresolvedCount = alerts.filter((a) => !a.is_resolved).length;
  const resolvedCount = alerts.length - unresolvedCount;
  const overspeedCount = alerts.filter((a) => a.alert_type === 'overspeed').length;

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return alerts.filter((a) => {
      if (filter === 'unresolved' && a.is_resolved) return false;
      if (filter === 'resolved' && !a.is_resolved) return false;
      if (filter === 'overspeed' && a.alert_type !== 'overspeed') return false;
      if (!q) return true;
      return (
        a.plate_number.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q)
      );
    });
  }, [alerts, filter, search]);

  return (
    <ScreenShell title="Alerts" subtitle={`${unresolvedCount} active unresolved alerts`}>
      <View style={styles.kpiRow}>
        <KpiTile label="Total Alerts" value={alerts.length} icon="notifications" tone="primary" />
        <KpiTile label="Unresolved" value={unresolvedCount} icon="warning" tone="danger" />
        <KpiTile label="Resolved" value={resolvedCount} icon="checkmark-done" tone="success" />
        <KpiTile label="Overspeed" value={overspeedCount} icon="speedometer" tone="warning" />
      </View>

      <BreakdownCard
        title="Alert Severity & Resolution"
        total={alerts.length}
        rows={[
          { label: 'Active / Unresolved', count: unresolvedCount, color: colors.danger },
          { label: 'Overspeed Events', count: overspeedCount, color: colors.warning },
          { label: 'Resolved', count: resolvedCount, color: colors.success },
        ]}
      />

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search plate, alert type, or message..."
      />

      <View style={styles.filterRow}>
        {(['all', 'unresolved', 'resolved', 'overspeed'] as const).map((tab) => {
          const active = filter === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setFilter(tab)}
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
                {tab.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          icon="notifications-off-outline"
          title="No Alerts"
          message="No alerts match the current filter."
        />
      ) : null}

      {filtered.map((a) => (
        <Card key={a.id}>
          <View style={styles.alertHead}>
            <View style={styles.flex1}>
              <Text style={[styles.title, { color: colors.text }]}>
                {a.plate_number} • {a.title}
              </Text>
              <Text style={[styles.time, { color: colors.textMuted }]}>{a.time_ago}</Text>
            </View>
            <StatusBadge
              label={a.is_resolved ? 'RESOLVED' : 'ACTIVE'}
              tone={a.is_resolved ? 'success' : 'danger'}
            />
          </View>

          <Text style={[styles.message, { color: colors.textSecondary }]}>{a.message}</Text>

          {!a.is_resolved && (
            <Pressable
              onPress={() => resolveAlert(a.id)}
              style={[styles.resolveBtn, { backgroundColor: `${colors.success}22` }]}>
              <Ionicons name="checkmark-done-outline" size={16} color={colors.success} />
              <Text style={[styles.resolveText, { color: colors.success }]}>
                Mark as Resolved
              </Text>
            </Pressable>
          )}
        </Card>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  kpiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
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
  alertHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  flex1: { flex: 1 },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  time: {
    fontSize: 11,
    marginTop: 2,
  },
  message: {
    fontSize: 13,
    lineHeight: 18,
  },
  resolveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 2,
  },
  resolveText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
