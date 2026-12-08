import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  Card,
  EmptyState,
  ScreenShell,
  SearchBar,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';
import type { Vehicle } from '@/types/tracker';

export default function VehiclesScreen() {
  const {
    colors,
    vehicles,
    drivers,
    alerts,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    testVehiclePing,
  } = useTracker();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const [plate, setPlate] = useState('');
  const [name, setName] = useState('');
  const [imei, setImei] = useState('');
  const [driverId, setDriverId] = useState<number | null>(null);
  const [fuelLevel, setFuelLevel] = useState('');
  const [error, setError] = useState<string | null>(null);

  const totalVehicles = vehicles.length;
  const onlineCount = vehicles.filter((v) => v.is_online).length;
  const movingCount = vehicles.filter((v) => v.is_online && v.speed > 0).length;
  const idleCount = vehicles.filter((v) => v.is_online && v.speed === 0).length;
  const offlineCount = totalVehicles - onlineCount;

  const pct = (n: number) => (totalVehicles > 0 ? Math.round((n / totalVehicles) * 100) : 0);

  const vehiclesWithFuel = vehicles.filter((v) => v.fuel_level != null);
  const avgFuel =
    vehiclesWithFuel.length > 0
      ? `${Math.round(
          vehiclesWithFuel.reduce((acc, v) => acc + (v.fuel_level ?? 0), 0) /
            vehiclesWithFuel.length
        )}%`
      : 'N/A';

  const overspeedAlerts = alerts.filter(
    (a) => !a.is_resolved && a.alert_type === 'overspeed'
  ).length;
  const lowBatteryAlerts = alerts.filter(
    (a) => !a.is_resolved && a.alert_type === 'low_battery'
  ).length;
  const lowFuelAlerts = alerts.filter(
    (a) => !a.is_resolved && a.alert_type === 'low_fuel'
  ).length;

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return vehicles;
    return vehicles.filter(
      (v) =>
        v.plate_number.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        v.imei.includes(q) ||
        v.driver.toLowerCase().includes(q)
    );
  }, [search, vehicles]);

  const openCreateModal = () => {
    setEditingVehicle(null);
    setPlate('');
    setName('');
    setImei('');
    setDriverId(null);
    setFuelLevel('');
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (v: Vehicle) => {
    setEditingVehicle(v);
    setPlate(v.plate_number);
    setName(v.name);
    setImei(v.imei);
    const matchedDriver = drivers.find(
      (d) => d.full_name === v.driver || d.username === v.driver
    );
    setDriverId(matchedDriver?.id ?? null);
    setFuelLevel(v.fuel_level != null ? String(v.fuel_level) : '');
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    setError(null);
    if (editingVehicle) {
      const res = await updateVehicle(editingVehicle.id, {
        plate_number: plate,
        name,
        imei,
        fuel_level: fuelLevel.trim() ? Number(fuelLevel) : undefined,
        driver_id: driverId,
      });
      if (!res.ok) {
        setError(res.error || 'Could not update vehicle');
        return;
      }
    } else {
      const res = await createVehicle({
        plate_number: plate,
        name,
        imei,
      });
      if (!res.ok) {
        setError(res.error || 'Could not add vehicle');
        return;
      }
    }
    setModalOpen(false);
  };

  const handleDelete = (id: number, plateNum: string) => {
    Alert.alert('Remove Vehicle', `Delete ${plateNum} from fleet?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteVehicle(id) },
    ]);
  };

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
      color: colors.accent,
    },
    {
      label: 'Moving Vehicles',
      value: movingCount,
      sub: 'Currently moving',
      icon: 'sync',
      color: colors.info,
    },
    {
      label: 'Idle Vehicles',
      value: idleCount,
      sub: 'Currently idle',
      icon: 'pause',
      color: colors.warning,
    },
    {
      label: 'Offline Vehicles',
      value: offlineCount,
      sub: 'Currently offline',
      icon: 'cloud-offline',
      color: colors.danger,
    },
  ];

  return (
    <ScreenShell
      title="Vehicles"
      subtitle="Manage and monitor your fleet vehicles">
      {/* 5 Stat Cards matching web app Vehicles screen */}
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
            <View style={[styles.statIcon, { backgroundColor: `${s.color}22` }]}>
              <Ionicons name={s.icon} size={18} color={s.color} />
            </View>
          </View>
        ))}
      </View>

      {/* 4-Card Dashboard Row: Vehicle Status, Fuel Overview, Alerts Summary, Quick Actions */}
      <View style={styles.summaryRow}>
        {/* Vehicle Status */}
        <Card style={styles.summaryCard}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Vehicle Status</Text>
          <View style={styles.statusHeader}>
            <Text style={[styles.statusBig, { color: colors.text }]}>{totalVehicles}</Text>
            <Text style={[styles.statusTotalLabel, { color: colors.textMuted }]}>Total</Text>
          </View>
          <View style={styles.statusList}>
            <View style={styles.statusItem}>
              <View style={[styles.dot, { backgroundColor: colors.accent }]} />
              <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                {onlineCount} ({pct(onlineCount)}%) Online
              </Text>
            </View>
            <View style={styles.statusItem}>
              <View style={[styles.dot, { backgroundColor: colors.info }]} />
              <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                {movingCount} ({pct(movingCount)}%) Moving
              </Text>
            </View>
            <View style={styles.statusItem}>
              <View style={[styles.dot, { backgroundColor: colors.warning }]} />
              <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                {idleCount} ({pct(idleCount)}%) Idle
              </Text>
            </View>
            <View style={styles.statusItem}>
              <View style={[styles.dot, { backgroundColor: colors.danger }]} />
              <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                {offlineCount} ({pct(offlineCount)}%) Offline
              </Text>
            </View>
          </View>
        </Card>

        {/* Fuel Overview */}
        <Card style={[styles.summaryCard, styles.fuelCard]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Fuel Overview</Text>
          <View style={styles.fuelGaugeWrap}>
            <View style={[styles.fuelArc, { borderColor: colors.accent }]}>
              <Text style={[styles.fuelValue, { color: colors.text }]}>{avgFuel}</Text>
              <Text style={[styles.fuelSub, { color: colors.textMuted }]}>
                Average Fuel Level
              </Text>
            </View>
          </View>
        </Card>

        {/* Alerts Summary */}
        <Card style={styles.summaryCard}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Alerts Summary</Text>
            <Pressable onPress={() => router.push('/alerts')}>
              <Text style={[styles.viewAll, { color: colors.primary }]}>View All</Text>
            </Pressable>
          </View>
          <View style={styles.alertSummaryList}>
            <View style={[styles.alertSummaryRow, { borderBottomColor: colors.border }]}>
              <View style={styles.alertLeft}>
                <Ionicons name="warning" size={15} color={colors.danger} />
                <Text style={[styles.alertLabel, { color: colors.textSecondary }]}>Overspeed</Text>
              </View>
              <Text style={[styles.alertCount, { color: colors.text }]}>{overspeedAlerts}</Text>
            </View>
            <View style={[styles.alertSummaryRow, { borderBottomColor: colors.border }]}>
              <View style={styles.alertLeft}>
                <Ionicons name="battery-dead-outline" size={15} color={colors.warning} />
                <Text style={[styles.alertLabel, { color: colors.textSecondary }]}>Low Battery</Text>
              </View>
              <Text style={[styles.alertCount, { color: colors.text }]}>{lowBatteryAlerts}</Text>
            </View>
            <View style={[styles.alertSummaryRow, { borderBottomWidth: 0 }]}>
              <View style={styles.alertLeft}>
                <Ionicons name="water-outline" size={15} color={colors.info} />
                <Text style={[styles.alertLabel, { color: colors.textSecondary }]}>Low Fuel</Text>
              </View>
              <Text style={[styles.alertCount, { color: colors.text }]}>{lowFuelAlerts}</Text>
            </View>
          </View>
        </Card>

        {/* Quick Actions */}
        <Card style={styles.summaryCard}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Quick Actions</Text>
          <Pressable
            onPress={openCreateModal}
            style={[styles.quickBtn, { backgroundColor: colors.backgroundElevated }]}>
            <Ionicons name="car-outline" size={16} color={colors.primary} />
            <Text style={[styles.quickText, { color: colors.text }]}>Add New Vehicle</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/drivers')}
            style={[styles.quickBtn, { backgroundColor: colors.backgroundElevated }]}>
            <Ionicons name="person-add-outline" size={16} color={colors.accent} />
            <Text style={[styles.quickText, { color: colors.text }]}>Assign Driver</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/maintenance')}
            style={[styles.quickBtn, { backgroundColor: colors.backgroundElevated }]}>
            <Ionicons name="build-outline" size={16} color={colors.warning} />
            <Text style={[styles.quickText, { color: colors.text }]}>Schedule Maintenance</Text>
          </Pressable>
        </Card>
      </View>

      <View style={styles.bodyActionRow}>
        <Text style={[styles.sectionHeading, { color: colors.text }]}>
          Fleet Vehicles ({filtered.length})
        </Text>
        <Pressable
          onPress={openCreateModal}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}>
          <Ionicons name="add" size={18} color="#ffffff" />
          <Text style={styles.addBtnText}>Add Vehicle</Text>
        </Pressable>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search vehicles by plate, model, IMEI, or driver..."
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon="car-outline"
          title="No Vehicles Found"
          message="Add a vehicle or sync with your Django tracker server."
        />
      ) : null}

      {filtered.map((v) => (
        <Card key={v.id}>
          <View style={styles.topRow}>
            <View style={styles.flex1}>
              <Text style={[styles.plate, { color: colors.text }]}>{v.plate_number}</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                {v.name || 'Fleet Vehicle'} • Driver: {v.driver}
              </Text>
              <Text style={[styles.imei, { color: colors.textMuted }]}>IMEI: {v.imei}</Text>
            </View>
            <StatusBadge
              label={v.is_online ? 'ONLINE' : 'OFFLINE'}
              tone={v.is_online ? 'success' : 'muted'}
            />
          </View>

          <View style={styles.statsDetailsRow}>
            <Text style={[styles.statText, { color: colors.textSecondary }]}>
              Speed: <Text style={{ color: colors.text, fontWeight: '700' }}>{v.speed} km/h</Text>
            </Text>
            <Text style={[styles.statText, { color: colors.textSecondary }]}>
              Fuel:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {v.fuel_level ?? '--'}%
              </Text>
            </Text>
            <Text style={[styles.statText, { color: colors.textSecondary }]}>
              Battery:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {v.battery_voltage ?? '--'}V
              </Text>
            </Text>
          </View>

          <View style={[styles.actionRow, { borderTopColor: colors.border }]}>
            <Pressable
              onPress={async () => {
                const msg = await testVehiclePing(v.id);
                Alert.alert('Test Ping', msg);
              }}
              style={[styles.btn, { backgroundColor: `${colors.accent}20` }]}>
              <Ionicons name="pulse-outline" size={15} color={colors.accent} />
              <Text style={[styles.btnText, { color: colors.accent }]}>Test Ping</Text>
            </Pressable>

            <Pressable
              onPress={() => openEditModal(v)}
              style={[styles.btn, { backgroundColor: `${colors.primary}20` }]}>
              <Ionicons name="create-outline" size={15} color={colors.primary} />
              <Text style={[styles.btnText, { color: colors.primary }]}>Edit</Text>
            </Pressable>

            <Pressable
              onPress={() => handleDelete(v.id, v.plate_number)}
              style={[styles.btn, { backgroundColor: `${colors.danger}20` }]}>
              <Ionicons name="trash-outline" size={15} color={colors.danger} />
              <Text style={[styles.btnText, { color: colors.danger }]}>Remove</Text>
            </Pressable>
          </View>
        </Card>
      ))}

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {editingVehicle ? `Edit ${editingVehicle.plate_number}` : 'Add New Vehicle'}
              </Text>
              <Pressable onPress={() => setModalOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            {error ? <Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text> : null}

            <TextInput
              value={plate}
              onChangeText={setPlate}
              placeholder="Plate Number (e.g. RAD 402 B) *"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Vehicle Name (e.g. Hilux 01)"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <TextInput
              value={imei}
              onChangeText={setImei}
              placeholder="FMB920 IMEI (15 digits) *"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            {editingVehicle ? (
              <>
                <TextInput
                  value={fuelLevel}
                  onChangeText={setFuelLevel}
                  placeholder="Fuel Level % (0-100)"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      borderColor: colors.border,
                      backgroundColor: colors.background,
                    },
                  ]}
                />
                {drivers.length > 0 && (
                  <View style={styles.driverChips}>
                    <Pressable
                      onPress={() => setDriverId(null)}
                      style={[
                        styles.driverChip,
                        {
                          borderColor: driverId === null ? colors.primary : colors.border,
                          backgroundColor:
                            driverId === null ? `${colors.primary}20` : colors.background,
                        },
                      ]}>
                      <Text
                        style={{
                          color: driverId === null ? colors.primary : colors.textSecondary,
                          fontSize: 12,
                          fontWeight: '600',
                        }}>
                        Unassigned
                      </Text>
                    </Pressable>
                    {drivers.map((d) => (
                      <Pressable
                        key={d.id}
                        onPress={() => setDriverId(d.id)}
                        style={[
                          styles.driverChip,
                          {
                            borderColor: driverId === d.id ? colors.primary : colors.border,
                            backgroundColor:
                              driverId === d.id ? `${colors.primary}20` : colors.background,
                          },
                        ]}>
                        <Text
                          style={{
                            color: driverId === d.id ? colors.primary : colors.textSecondary,
                            fontSize: 12,
                            fontWeight: '600',
                          }}>
                          {d.full_name}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </>
            ) : null}

            <Pressable
              onPress={handleSave}
              style={[styles.submitBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.submitText}>
                {editingVehicle ? 'Update Vehicle' : 'Save Vehicle'}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  bodyActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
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
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryCard: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 210,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  viewAll: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  statusBig: {
    fontSize: 24,
    fontWeight: '800',
  },
  statusTotalLabel: {
    fontSize: 12,
  },
  statusList: {
    gap: 6,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  fuelCard: {
    justifyContent: 'space-between',
  },
  fuelGaugeWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  fuelArc: {
    borderTopWidth: 6,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopLeftRadius: 70,
    borderTopRightRadius: 70,
    paddingTop: 18,
    paddingHorizontal: 22,
    paddingBottom: 6,
    alignItems: 'center',
  },
  fuelValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  fuelSub: {
    fontSize: 11,
    marginTop: 2,
  },
  alertSummaryList: {
    gap: 6,
  },
  alertSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  alertLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  alertCount: {
    fontSize: 14,
    fontWeight: '700',
  },
  quickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  quickText: {
    fontSize: 13,
    fontWeight: '600',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  flex1: { flex: 1, gap: 2 },
  plate: {
    fontSize: 16,
    fontWeight: '800',
  },
  sub: {
    fontSize: 12,
  },
  imei: {
    fontSize: 11,
    fontFamily: 'monospace',
  },
  statsDetailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  statText: {
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  btnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    gap: 12,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
  },
  submitBtn: {
    height: 46,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  driverChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  driverChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
});
