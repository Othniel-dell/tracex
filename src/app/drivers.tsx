import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  Card,
  EmptyState,
  ScreenShell,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';
import type { AccountStatus, DriverItem } from '@/types/tracker';

export default function DriversScreen() {
  const { colors, drivers, updateUser, deleteUser } = useTracker();
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<DriverItem | null>(null);

  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<AccountStatus>('approved');
  const [formError, setFormError] = useState<string | null>(null);

  const approvedCount = drivers.filter((d) => d.status === 'approved').length;
  const pendingCount = drivers.filter((d) => d.status === 'pending').length;
  const suspendedCount = drivers.filter((d) => d.status === 'suspended').length;

  const openEditModal = (d: DriverItem) => {
    setEditingDriver(d);
    setUsername(d.username);
    setFirstName(d.first_name);
    setLastName(d.last_name);
    setEmail(d.email === '--' ? '' : d.email);
    setPhone(d.phone === '--' ? '' : d.phone);
    setStatus(d.status);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!editingDriver) return;
    setFormError(null);
    const res = await updateUser(editingDriver.id, {
      username,
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      role: 'driver',
      status,
    });
    if (!res.ok) {
      setFormError(res.error || 'Could not update driver');
      return;
    }
    setModalOpen(false);
  };

  const confirmDelete = (id: number, name: string) => {
    Alert.alert('Remove Driver', `Delete driver "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteUser(id);
          setModalOpen(false);
        },
      },
    ]);
  };

  const statCards = [
    { label: 'Total Drivers', value: drivers.length },
    { label: 'Approved', value: approvedCount },
    { label: 'Pending', value: pendingCount },
    { label: 'Suspended', value: suspendedCount },
  ];

  return (
    <ScreenShell
      title="Drivers"
      subtitle="Real driver accounts from database">
      {/* Top 4 Stat Cards matching web app Drivers screen */}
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
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{s.label}</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{s.value}</Text>
          </View>
        ))}
      </View>

      {/* Registered Drivers Table Card */}
      <Card style={styles.tableCard}>
        <View style={styles.bodyActionRow}>
          <Text style={[styles.tableTitle, { color: colors.text }]}>Registered Drivers</Text>
          <Pressable
            onPress={() => router.push('/admin')}
            style={[styles.manageBtn, { backgroundColor: colors.primary }]}>
            <Ionicons name="person-add" size={15} color="#ffffff" />
            <Text style={styles.manageBtnText}>Manage Users & Drivers</Text>
          </Pressable>
        </View>

        {drivers.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="No Drivers Found"
            message="No driver accounts returned from the tracker server."
          />
        ) : isWide ? (
          <View>
            <View style={[styles.tableHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.th, styles.colName, { color: colors.textSecondary }]}>Name</Text>
              <Text style={[styles.th, styles.colUser, { color: colors.textSecondary }]}>
                Username
              </Text>
              <Text style={[styles.th, styles.colPhone, { color: colors.textSecondary }]}>
                Phone
              </Text>
              <Text style={[styles.th, styles.colEmail, { color: colors.textSecondary }]}>
                Email
              </Text>
              <Text style={[styles.th, styles.colVeh, { color: colors.textSecondary }]}>
                Assigned Vehicles
              </Text>
              <Text style={[styles.th, styles.colStatus, { color: colors.textSecondary }]}>
                Status
              </Text>
              <Text style={[styles.th, styles.colAct, { color: colors.textSecondary }]}>
                Actions
              </Text>
            </View>

            {drivers.map((d) => (
              <View
                key={d.id}
                style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                <Text style={[styles.tdBold, styles.colName, { color: colors.text }]}>
                  {d.full_name}
                </Text>
                <Text style={[styles.td, styles.colUser, { color: colors.textSecondary }]}>
                  {d.username}
                </Text>
                <Text style={[styles.td, styles.colPhone, { color: colors.textSecondary }]}>
                  {d.phone}
                </Text>
                <Text style={[styles.td, styles.colEmail, { color: colors.textSecondary }]}>
                  {d.email}
                </Text>
                <Text style={[styles.td, styles.colVeh, { color: colors.textSecondary }]}>
                  {d.assigned_vehicles.length > 0
                    ? d.assigned_vehicles.join(', ')
                    : 'Unassigned'}
                </Text>
                <Text style={[styles.td, styles.colStatus, { color: colors.textSecondary }]}>
                  {d.status}
                </Text>
                <Pressable
                  onPress={() => openEditModal(d)}
                  style={[styles.colAct, styles.editLink]}>
                  <Ionicons name="create-outline" size={15} color={colors.primary} />
                  <Text style={[styles.editLinkText, { color: colors.primary }]}>Edit</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.mobileList}>
            {drivers.map((d) => (
              <View
                key={d.id}
                style={[styles.mobileRow, { borderTopColor: colors.border }]}>
                <View style={styles.mobileTop}>
                  <View style={styles.flex1}>
                    <Text style={[styles.tdBold, { color: colors.text }]}>{d.full_name}</Text>
                    <Text style={[styles.td, { color: colors.textSecondary }]}>
                      @{d.username} • {d.phone} • {d.email}
                    </Text>
                    <Text style={[styles.td, { color: colors.textMuted }]}>
                      Vehicles:{' '}
                      {d.assigned_vehicles.length > 0
                        ? d.assigned_vehicles.join(', ')
                        : 'Unassigned'}
                    </Text>
                  </View>
                  <View style={styles.mobileRight}>
                    <StatusBadge
                      label={d.status}
                      tone={
                        d.status === 'approved'
                          ? 'success'
                          : d.status === 'pending'
                            ? 'warning'
                            : 'danger'
                      }
                    />
                    <Pressable onPress={() => openEditModal(d)} style={styles.editLink}>
                      <Ionicons name="create-outline" size={15} color={colors.primary} />
                      <Text style={[styles.editLinkText, { color: colors.primary }]}>Edit</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>

      {/* Edit Driver Modal */}
      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Edit {editingDriver?.full_name}
              </Text>
              <Pressable onPress={() => setModalOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            {formError ? (
              <Text style={{ color: colors.danger, fontSize: 13 }}>{formError}</Text>
            ) : null}

            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="Username *"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <View style={styles.twoCol}>
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First Name"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  styles.flex1,
                  { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                ]}
              />
              <TextInput
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last Name"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  styles.flex1,
                  { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                ]}
              />
            </View>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />

            <View style={styles.twoCol}>
              {(['approved', 'pending', 'suspended'] as const).map((st) => (
                <Pressable
                  key={st}
                  onPress={() => setStatus(st)}
                  style={[
                    styles.statusChoice,
                    {
                      borderColor: status === st ? colors.accent : colors.border,
                      backgroundColor:
                        status === st ? `${colors.accent}20` : colors.background,
                    },
                  ]}>
                  <Text
                    style={{
                      color: status === st ? colors.accent : colors.textSecondary,
                      fontSize: 11,
                      fontWeight: '700',
                    }}>
                    {st.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.twoCol}>
              <Pressable
                onPress={handleSave}
                style={[styles.submitBtn, styles.flex1, { backgroundColor: colors.primary }]}>
                <Text style={styles.submitText}>Update Driver</Text>
              </Pressable>
              {editingDriver && (
                <Pressable
                  onPress={() => confirmDelete(editingDriver.id, editingDriver.full_name)}
                  style={[styles.deleteBtn, { backgroundColor: `${colors.danger}20` }]}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  manageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  manageBtnText: { color: '#ffffff', fontSize: 11, fontWeight: '700' },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: '22%',
    minWidth: 140,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  statLabel: { fontSize: 12, fontWeight: '500' },
  statValue: { fontSize: 24, fontWeight: '800' },
  tableCard: { gap: 12 },
  bodyActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  tableTitle: { fontSize: 16, fontWeight: '700' },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  th: { fontSize: 12, fontWeight: '700' },
  tdBold: { fontSize: 13, fontWeight: '700' },
  td: { fontSize: 13 },
  colName: { flex: 1.1 },
  colUser: { flex: 1 },
  colPhone: { flex: 1.1 },
  colEmail: { flex: 1.4 },
  colVeh: { flex: 1.2 },
  colStatus: { flex: 0.9 },
  colAct: { flex: 0.7 },
  editLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editLinkText: { fontSize: 13, fontWeight: '600' },
  mobileList: { gap: 0 },
  mobileRow: { borderTopWidth: 1, paddingVertical: 12 },
  mobileTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  mobileRight: { alignItems: 'flex-end', gap: 8 },
  flex1: { flex: 1, gap: 2 },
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
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 44, fontSize: 14 },
  twoCol: { flexDirection: 'row', gap: 8 },
  statusChoice: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: { height: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  deleteBtn: {
    width: 46,
    height: 46,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
