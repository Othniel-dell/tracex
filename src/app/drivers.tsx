import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  Card,
  EmptyState,
  KpiTile,
  ScreenShell,
  SearchBar,
  SectionTitle,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';
import type { AccountStatus, DriverItem } from '@/types/tracker';

export default function DriversScreen() {
  const { colors, drivers, createUser, updateUser, updateUserStatus, deleteUser } = useTracker();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<DriverItem | null>(null);

  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<AccountStatus>('approved');
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return drivers;
    return drivers.filter(
      (d) =>
        d.full_name.toLowerCase().includes(q) ||
        d.username.toLowerCase().includes(q) ||
        d.phone.toLowerCase().includes(q) ||
        d.assigned_vehicles.some((p) => p.toLowerCase().includes(q))
    );
  }, [drivers, search]);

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
    setFormError(null);
    const res = editingDriver
      ? await updateUser(editingDriver.id, {
          username,
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
          role: 'driver',
          status,
        })
      : await createUser({
          username,
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
          role: 'driver',
          status,
        });

    if (!res.ok) {
      setFormError(res.error || 'Could not save driver');
      return;
    }
    setModalOpen(false);
  };

  const confirmDelete = (id: number, name: string) => {
    Alert.alert('Remove Driver', `Delete driver "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteUser(id) },
    ]);
  };

  return (
    <ScreenShell
      title="Drivers"
      subtitle="Real driver accounts from database"
      showBack
      rightAction={
        <Pressable
          onPress={() => router.push('/admin')}
          style={[styles.manageBtn, { backgroundColor: colors.primary }]}>
          <Ionicons name="person-add" size={15} color="#ffffff" />
          <Text style={styles.manageBtnText}>Manage Users & Drivers</Text>
        </Pressable>
      }>
      <View style={styles.kpiRow}>
        <KpiTile label="Total Drivers" value={drivers.length} icon="people" tone="primary" />
        <KpiTile label="Approved" value={approvedCount} icon="checkmark-circle" tone="success" />
        <KpiTile label="Pending" value={pendingCount} icon="time" tone="warning" />
        <KpiTile label="Suspended" value={suspendedCount} icon="ban" tone="danger" />
      </View>

      <SectionTitle title="Registered Drivers" />

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search driver name, phone, or plate..."
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No Drivers Found"
          message="No driver accounts returned from the tracker server."
        />
      ) : null}

      {filtered.map((d) => (
        <Card key={d.id}>
          <View style={styles.row}>
            <View style={styles.flex1}>
              <Text style={[styles.name, { color: colors.text }]}>{d.full_name}</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                Username: {d.username} • Phone: {d.phone}
              </Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>Email: {d.email}</Text>
            </View>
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
          </View>

          <View style={[styles.vehicleBox, { backgroundColor: colors.backgroundElevated }]}>
            <Text style={[styles.vehicleLabel, { color: colors.textSecondary }]}>
              Assigned Vehicles:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {d.assigned_vehicles.length > 0 ? d.assigned_vehicles.join(', ') : 'Unassigned'}
              </Text>
            </Text>
          </View>

          <View style={[styles.actions, { borderTopColor: colors.border }]}>
            <Pressable
              onPress={() => openEditModal(d)}
              style={[styles.btn, { backgroundColor: `${colors.primary}20` }]}>
              <Ionicons name="create-outline" size={15} color={colors.primary} />
              <Text style={[styles.btnText, { color: colors.primary }]}>Edit</Text>
            </Pressable>

            {d.status !== 'approved' ? (
              <Pressable
                onPress={() => updateUserStatus(d.id, 'approved')}
                style={[styles.btn, { backgroundColor: `${colors.success}20` }]}>
                <Ionicons name="checkmark-circle-outline" size={15} color={colors.success} />
                <Text style={[styles.btnText, { color: colors.success }]}>Approve</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => updateUserStatus(d.id, 'suspended')}
                style={[styles.btn, { backgroundColor: `${colors.warning}20` }]}>
                <Ionicons name="pause-circle-outline" size={15} color={colors.warning} />
                <Text style={[styles.btnText, { color: colors.warning }]}>Suspend</Text>
              </Pressable>
            )}

            <Pressable
              onPress={() => confirmDelete(d.id, d.full_name)}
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
                {editingDriver ? `Edit ${editingDriver.full_name}` : 'Add New Driver'}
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

            <Pressable
              onPress={handleSave}
              style={[styles.submitBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.submitText}>
                {editingDriver ? 'Update Driver' : 'Save Driver'}
              </Text>
            </Pressable>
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
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  flex1: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontWeight: '700' },
  meta: { fontSize: 12 },
  vehicleBox: { padding: 10, borderRadius: 8 },
  vehicleLabel: { fontSize: 12 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 10, borderTopWidth: 1 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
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
});
