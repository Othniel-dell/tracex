import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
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
  KpiTile,
  ScreenShell,
  SectionTitle,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';
import type { MaintenanceItem } from '@/types/tracker';

export default function MaintenanceScreen() {
  const {
    colors,
    maintenance,
    vehicles,
    createMaintenance,
    updateMaintenance,
    updateMaintenanceStatus,
    deleteMaintenance,
  } = useTracker();

  // Inline Schedule Maintenance form matching web app
  const [selectedVehicleId, setSelectedVehicleId] = useState<number>(vehicles[0]?.id ?? 0);
  const [serviceType, setServiceType] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MaintenanceItem | null>(null);
  const [editServiceType, setEditServiceType] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editStatus, setEditStatus] = useState<MaintenanceItem['status']>('scheduled');
  const [editError, setEditError] = useState<string | null>(null);

  const scheduledCount = maintenance.filter((m) => m.status === 'scheduled').length;
  const overdueCount = maintenance.filter((m) => m.status === 'overdue').length;
  const completedCount = maintenance.filter((m) => m.status === 'completed').length;

  const activeVehicleId = selectedVehicleId || vehicles[0]?.id || 0;

  const handleInlineCreate = async () => {
    setCreateError(null);
    if (!activeVehicleId) {
      setCreateError('No vehicle available to schedule.');
      return;
    }
    const res = await createMaintenance({
      vehicle_id: activeVehicleId,
      service_type: serviceType,
      due_date: dueDate,
      status: 'scheduled',
      notes: '',
    });
    if (!res.ok) {
      setCreateError(res.error || 'Could not add service');
      return;
    }
    setServiceType('');
    setDueDate('');
  };

  const openEditModal = (m: MaintenanceItem) => {
    setEditingRecord(m);
    setEditServiceType(m.service_type);
    setEditDueDate(m.due_date === '--' ? '' : m.due_date);
    setEditStatus(m.status);
    setEditError(null);
    setEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingRecord) return;
    setEditError(null);
    const res = await updateMaintenance(editingRecord.id, {
      service_type: editServiceType,
      due_date: editDueDate,
      status: editStatus,
    });
    if (!res.ok) {
      setEditError(res.error || 'Could not update maintenance record');
      return;
    }
    setEditModalOpen(false);
  };

  return (
    <ScreenShell
      title="Maintenance"
      subtitle="Real vehicle service schedules and logs"
      showBack>
      <View style={styles.kpiRow}>
        <KpiTile label="Total Tasks" value={maintenance.length} icon="build" tone="primary" />
        <KpiTile label="Scheduled" value={scheduledCount} icon="calendar" tone="warning" />
        <KpiTile label="Overdue" value={overdueCount} icon="alert-circle" tone="danger" />
        <KpiTile label="Completed" value={completedCount} icon="checkmark-circle" tone="success" />
      </View>

      {/* Inline Schedule Maintenance matching web app */}
      <Card>
        <Text style={[styles.sectionHeader, { color: colors.text }]}>Schedule Maintenance</Text>
        {createError ? (
          <Text style={{ color: colors.danger, fontSize: 12 }}>{createError}</Text>
        ) : null}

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

        <View style={styles.twoCol}>
          <TextInput
            value={serviceType}
            onChangeText={setServiceType}
            placeholder="Service (e.g. Oil Change)"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              styles.flex1,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />
          <TextInput
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              styles.flex1,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />
        </View>

        <Pressable
          onPress={handleInlineCreate}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.primaryBtnText}>Add Service</Text>
        </Pressable>
      </Card>

      <SectionTitle title="Maintenance Log" />

      {maintenance.length === 0 ? (
        <EmptyState
          icon="build-outline"
          title="No Maintenance Records"
          message="No maintenance records scheduled yet."
        />
      ) : null}

      {maintenance.map((m) => {
        const tone =
          m.status === 'completed'
            ? 'success'
            : m.status === 'overdue'
              ? 'danger'
              : 'warning';
        return (
          <Card key={m.id}>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {m.plate_number} • {m.service_type}
                </Text>
                <Text style={[styles.due, { color: colors.textSecondary }]}>
                  Due Date: {m.due_date}
                </Text>
              </View>
              <StatusBadge label={m.status.toUpperCase()} tone={tone} />
            </View>

            <View style={[styles.actions, { borderTopColor: colors.border }]}>
              <Pressable
                onPress={() => openEditModal(m)}
                style={[styles.btn, { backgroundColor: `${colors.primary}20` }]}>
                <Ionicons name="create-outline" size={15} color={colors.primary} />
                <Text style={[styles.btnText, { color: colors.primary }]}>Edit</Text>
              </Pressable>
              {m.status !== 'completed' && (
                <Pressable
                  onPress={() => updateMaintenanceStatus(m.id, 'completed')}
                  style={[styles.btn, { backgroundColor: `${colors.success}20` }]}>
                  <Ionicons name="checkmark-outline" size={15} color={colors.success} />
                  <Text style={[styles.btnText, { color: colors.success }]}>Complete</Text>
                </Pressable>
              )}
              <Pressable
                onPress={() =>
                  Alert.alert('Delete Record', `Remove "${m.service_type}"?`, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive', onPress: () => deleteMaintenance(m.id) },
                  ])
                }
                style={[styles.btn, { backgroundColor: `${colors.danger}20` }]}>
                <Ionicons name="trash-outline" size={15} color={colors.danger} />
                <Text style={[styles.btnText, { color: colors.danger }]}>Delete</Text>
              </Pressable>
            </View>
          </Card>
        );
      })}

      <Modal visible={editModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Edit {editingRecord?.plate_number}
              </Text>
              <Pressable onPress={() => setEditModalOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>
            {editError ? (
              <Text style={{ color: colors.danger, fontSize: 13 }}>{editError}</Text>
            ) : null}

            <TextInput
              value={editServiceType}
              onChangeText={setEditServiceType}
              placeholder="Service Type *"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <TextInput
              value={editDueDate}
              onChangeText={setEditDueDate}
              placeholder="Due Date (YYYY-MM-DD)"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <View style={styles.plateChips}>
              {(['scheduled', 'overdue', 'completed'] as const).map((st) => {
                const active = editStatus === st;
                return (
                  <Pressable
                    key={st}
                    onPress={() => setEditStatus(st)}
                    style={[
                      styles.plateChip,
                      {
                        borderColor: active ? colors.accent : colors.border,
                        backgroundColor: active ? `${colors.accent}22` : colors.background,
                      },
                    ]}>
                    <Text
                      style={{
                        color: active ? colors.accent : colors.textSecondary,
                        fontSize: 12,
                        fontWeight: '700',
                      }}>
                      {st.toUpperCase()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable
              onPress={handleSaveEdit}
              style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.primaryBtnText}>Update Service</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  sectionHeader: { fontSize: 15, fontWeight: '700' },
  plateChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  plateChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  flex1: { flex: 1, gap: 2 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 44, fontSize: 14 },
  primaryBtn: {
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  title: { fontSize: 15, fontWeight: '700' },
  due: { fontSize: 12 },
  actions: { flexDirection: 'row', gap: 10, paddingTop: 10, borderTopWidth: 1 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  btnText: { fontSize: 12, fontWeight: '700' },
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
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 17, fontWeight: '700' },
});
