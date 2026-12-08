import { Ionicons } from '@expo/vector-icons';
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
  KpiTile,
  ScreenShell,
  SearchBar,
  SectionTitle,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';
import type { AccountRole, AccountStatus, AccountUser } from '@/types/tracker';

export default function AdminScreen() {
  const {
    colors,
    users,
    createUser,
    updateUser,
    updateUserStatus,
    updateUserRole,
    deleteUser,
  } = useTracker();

  // Inline Create User / Driver form matching web app Users & Roles screen
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AccountRole>('driver');
  const [createError, setCreateError] = useState<string | null>(null);

  // Filter & Search
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'driver' | 'pending'>('all');

  // Edit Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AccountUser | null>(null);
  const [editUsername, setEditUsername] = useState('');
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState<AccountRole>('driver');
  const [editStatus, setEditStatus] = useState<AccountStatus>('approved');
  const [editError, setEditError] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase().trim();
    return users.filter((u) => {
      if (roleFilter === 'admin' && u.role !== 'admin') return false;
      if (roleFilter === 'driver' && u.role !== 'driver') return false;
      if (roleFilter === 'pending' && u.status !== 'pending') return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [roleFilter, search, users]);

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const driverCount = users.filter((u) => u.role === 'driver').length;
  const approvedCount = users.filter((u) => u.status === 'approved').length;

  const handleInlineCreate = async () => {
    setCreateError(null);
    const parts = fullName.trim().split(/\s+/);
    const first_name = parts[0] || '';
    const last_name = parts.slice(1).join(' ');
    const res = await createUser({
      username,
      first_name,
      last_name,
      email,
      phone,
      role,
      status: 'approved',
    });
    if (!res.ok) {
      setCreateError(res.error || 'Could not create user');
      return;
    }
    setUsername('');
    setFullName('');
    setPhone('');
    setEmail('');
  };

  const openEditModal = (u: AccountUser) => {
    setEditingUser(u);
    setEditUsername(u.username);
    setEditFirstName(u.first_name);
    setEditLastName(u.last_name);
    setEditEmail(u.email === '--' ? '' : u.email);
    setEditPhone(u.phone === '--' ? '' : u.phone);
    setEditRole(u.role);
    setEditStatus(u.status);
    setEditError(null);
    setEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;
    setEditError(null);
    const res = await updateUser(editingUser.id, {
      username: editUsername,
      first_name: editFirstName,
      last_name: editLastName,
      email: editEmail,
      phone: editPhone,
      role: editRole,
      status: editStatus,
    });
    if (!res.ok) {
      setEditError(res.error || 'Could not update user');
      return;
    }
    setEditModalOpen(false);
  };

  const confirmDeleteUser = (id: number, uname: string) => {
    Alert.alert('Delete User', `Remove account "${uname}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteUser(id) },
    ]);
  };

  return (
    <ScreenShell
      title="Users & Roles"
      subtitle="Real accounts from database"
      showBack>
      <View style={styles.kpiGrid}>
        <KpiTile label="Total Users" value={users.length} icon="people" tone="primary" />
        <KpiTile label="Admins" value={adminCount} icon="shield-checkmark" tone="accent" />
        <KpiTile label="Drivers" value={driverCount} icon="car-sport" tone="success" />
        <KpiTile label="Approved" value={approvedCount} icon="checkmark-done" tone="warning" />
      </View>

      {/* Inline Create User / Driver matching web app */}
      <Card>
        <Text style={[styles.sectionHeader, { color: colors.text }]}>Create User / Driver</Text>
        {createError ? (
          <Text style={{ color: colors.danger, fontSize: 12 }}>{createError}</Text>
        ) : null}
        <View style={styles.twoCol}>
          <TextInput
            value={username}
            onChangeText={setUsername}
            placeholder="Username *"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            style={[
              styles.modalInput,
              styles.flex1,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Full Name"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.modalInput,
              styles.flex1,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />
        </View>
        <View style={styles.twoCol}>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Phone"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            style={[
              styles.modalInput,
              styles.flex1,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[
              styles.modalInput,
              styles.flex1,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />
        </View>
        <View style={styles.twoCol}>
          {(['driver', 'admin'] as const).map((r) => (
            <Pressable
              key={r}
              onPress={() => setRole(r)}
              style={[
                styles.roleChoice,
                {
                  borderColor: role === r ? colors.primary : colors.border,
                  backgroundColor: role === r ? `${colors.primary}20` : colors.background,
                },
              ]}>
              <Text
                style={{
                  color: role === r ? colors.primary : colors.textSecondary,
                  fontWeight: '700',
                  fontSize: 12,
                }}>
                {r === 'admin' ? 'Admin' : 'Driver'}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={handleInlineCreate}
          style={[styles.submitBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.submitBtnText}>Add User</Text>
        </Pressable>
      </Card>

      <SectionTitle title="Accounts" />

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search by username, name, or email..."
      />

      <View style={styles.filterRow}>
        {(['all', 'admin', 'driver', 'pending'] as const).map((tab) => {
          const active = roleFilter === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setRoleFilter(tab)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? colors.primary : colors.backgroundElement,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.filterText,
                  { color: active ? '#ffffff' : colors.textSecondary },
                ]}>
                {tab.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {filteredUsers.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No Accounts Found"
          message="Add a user above or sync with your Django tracker server."
        />
      ) : null}

      {filteredUsers.map((u) => {
        const statusTone =
          u.status === 'approved'
            ? 'success'
            : u.status === 'pending'
              ? 'warning'
              : 'danger';
        return (
          <Card key={u.id}>
            <View style={styles.userTop}>
              <View style={styles.userInfo}>
                <Text style={[styles.userName, { color: colors.text }]}>{u.username}</Text>
                <Text style={[styles.userMeta, { color: colors.textSecondary }]}>
                  Name: {u.full_name} • Phone: {u.phone}
                </Text>
                <Text style={[styles.userMeta, { color: colors.textMuted }]}>
                  Email: {u.email}
                </Text>
              </View>
              <View style={styles.badgeCol}>
                <StatusBadge label={u.role} tone={u.role === 'admin' ? 'accent' : 'info'} />
                <StatusBadge label={u.status} tone={statusTone} />
              </View>
            </View>

            <View style={[styles.userActions, { borderTopColor: colors.border }]}>
              <Pressable
                onPress={() => openEditModal(u)}
                style={[styles.smallBtn, { backgroundColor: `${colors.accent}20` }]}>
                <Ionicons name="create-outline" size={15} color={colors.accent} />
                <Text style={[styles.smallBtnText, { color: colors.accent }]}>Edit</Text>
              </Pressable>

              {u.status !== 'approved' ? (
                <Pressable
                  onPress={() => updateUserStatus(u.id, 'approved')}
                  style={[styles.smallBtn, { backgroundColor: `${colors.success}20` }]}>
                  <Ionicons name="checkmark-circle-outline" size={15} color={colors.success} />
                  <Text style={[styles.smallBtnText, { color: colors.success }]}>Approve</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => updateUserStatus(u.id, 'suspended')}
                  style={[styles.smallBtn, { backgroundColor: `${colors.warning}20` }]}>
                  <Ionicons name="pause-circle-outline" size={15} color={colors.warning} />
                  <Text style={[styles.smallBtnText, { color: colors.warning }]}>Suspend</Text>
                </Pressable>
              )}

              <Pressable
                onPress={() => updateUserRole(u.id, u.role === 'admin' ? 'driver' : 'admin')}
                style={[styles.smallBtn, { backgroundColor: `${colors.primary}20` }]}>
                <Ionicons name="swap-horizontal-outline" size={15} color={colors.primary} />
                <Text style={[styles.smallBtnText, { color: colors.primary }]}>
                  {u.role === 'admin' ? 'Make Driver' : 'Make Admin'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => confirmDeleteUser(u.id, u.username)}
                style={[styles.smallBtn, { backgroundColor: `${colors.danger}20` }]}>
                <Ionicons name="trash-outline" size={15} color={colors.danger} />
                <Text style={[styles.smallBtnText, { color: colors.danger }]}>Delete</Text>
              </Pressable>
            </View>
          </Card>
        );
      })}

      {/* Edit User Modal */}
      <Modal visible={editModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Edit @{editingUser?.username}
              </Text>
              <Pressable onPress={() => setEditModalOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            {editError ? (
              <Text style={{ color: colors.danger, fontSize: 13 }}>{editError}</Text>
            ) : null}

            <TextInput
              value={editUsername}
              onChangeText={setEditUsername}
              placeholder="Username *"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              style={[
                styles.modalInput,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <View style={styles.twoCol}>
              <TextInput
                value={editFirstName}
                onChangeText={setEditFirstName}
                placeholder="First Name"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.modalInput,
                  styles.flex1,
                  { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                ]}
              />
              <TextInput
                value={editLastName}
                onChangeText={setEditLastName}
                placeholder="Last Name"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.modalInput,
                  styles.flex1,
                  { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                ]}
              />
            </View>
            <TextInput
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Email"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[
                styles.modalInput,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <TextInput
              value={editPhone}
              onChangeText={setEditPhone}
              placeholder="Phone"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
              style={[
                styles.modalInput,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />

            <View style={styles.twoCol}>
              {(['driver', 'admin'] as const).map((r) => (
                <Pressable
                  key={r}
                  onPress={() => setEditRole(r)}
                  style={[
                    styles.roleChoice,
                    {
                      borderColor: editRole === r ? colors.primary : colors.border,
                      backgroundColor:
                        editRole === r ? `${colors.primary}20` : colors.background,
                    },
                  ]}>
                  <Text
                    style={{
                      color: editRole === r ? colors.primary : colors.textSecondary,
                      fontWeight: '700',
                    }}>
                    {r.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.twoCol}>
              {(['approved', 'pending', 'suspended'] as const).map((st) => (
                <Pressable
                  key={st}
                  onPress={() => setEditStatus(st)}
                  style={[
                    styles.roleChoice,
                    {
                      borderColor: editStatus === st ? colors.accent : colors.border,
                      backgroundColor:
                        editStatus === st ? `${colors.accent}20` : colors.background,
                    },
                  ]}>
                  <Text
                    style={{
                      color: editStatus === st ? colors.accent : colors.textSecondary,
                      fontWeight: '700',
                      fontSize: 11,
                    }}>
                    {st.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={handleSaveEdit}
              style={[styles.submitBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.submitBtnText}>Update User</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  sectionHeader: { fontSize: 15, fontWeight: '700' },
  filterRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: { fontSize: 11, fontWeight: '700' },
  userTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  userInfo: { flex: 1, gap: 3 },
  userName: { fontSize: 15, fontWeight: '700' },
  userMeta: { fontSize: 12 },
  badgeCol: { alignItems: 'flex-end', gap: 6 },
  userActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  smallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  smallBtnText: { fontSize: 12, fontWeight: '700' },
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
  modalInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  flex1: { flex: 1 },
  roleChoice: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
});
