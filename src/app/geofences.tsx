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
  ScreenShell,
  SectionTitle,
  StatusBadge,
} from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';
import type { GeofenceItem } from '@/types/tracker';

export default function GeofencesScreen() {
  const {
    colors,
    geofences,
    vehicles,
    createGeofence,
    updateGeofence,
    toggleGeofenceActive,
    deleteGeofence,
  } = useTracker();

  // Inline Create Form matching web app Geofences screen
  const [name, setName] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<GeofenceItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editLat, setEditLat] = useState('');
  const [editLng, setEditLng] = useState('');
  const [editRadius, setEditRadius] = useState('500');
  const [editError, setEditError] = useState<string | null>(null);

  const handleInlineCreate = async () => {
    setCreateError(null);
    const res = await createGeofence({
      name,
      latitude: Number(lat) || 5.7414,
      longitude: Number(lng) || 0.0382,
      radius_meters: 500,
    });
    if (!res.ok) {
      setCreateError(res.error || 'Could not add geofence');
      return;
    }
    setName('');
    setLat('');
    setLng('');
  };

  const openEditModal = (g: GeofenceItem) => {
    setEditingZone(g);
    setEditName(g.name);
    setEditLat(String(g.latitude));
    setEditLng(String(g.longitude));
    setEditRadius(String(g.radius_meters));
    setEditError(null);
    setEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingZone) return;
    setEditError(null);
    const res = await updateGeofence(editingZone.id, {
      name: editName,
      latitude: Number(editLat) || editingZone.latitude,
      longitude: Number(editLng) || editingZone.longitude,
      radius_meters: Number(editRadius) || 500,
    });
    if (!res.ok) {
      setEditError(res.error || 'Could not update geofence');
      return;
    }
    setEditModalOpen(false);
  };

  return (
    <ScreenShell
      title="Geofences"
      subtitle="Real geofence zones evaluated against live vehicle positions"
      showBack>
      {/* Inline Create Geofence Zone matching web app */}
      <Card>
        <Text style={[styles.sectionHeader, { color: colors.text }]}>Create Geofence Zone</Text>
        {createError ? (
          <Text style={{ color: colors.danger, fontSize: 12 }}>{createError}</Text>
        ) : null}
        <View style={styles.inlineGrid}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Zone Name (e.g. Accra Yard)"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.inlineInput,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />
          <View style={styles.twoCol}>
            <TextInput
              value={lat}
              onChangeText={setLat}
              placeholder="Latitude (e.g. 5.7414)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              style={[
                styles.inlineInput,
                styles.flex1,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <TextInput
              value={lng}
              onChangeText={setLng}
              placeholder="Longitude (e.g. 0.0382)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              style={[
                styles.inlineInput,
                styles.flex1,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
          </View>
          <Pressable
            onPress={handleInlineCreate}
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.primaryBtnText}>Add Geofence (500m)</Text>
          </Pressable>
        </View>
      </Card>

      {/* Geofence Zone Map Preview */}
      <Card>
        <View style={styles.mapHeader}>
          <Text style={[styles.sectionHeader, { color: colors.text }]}>Geofence Map Preview</Text>
          <StatusBadge label={`${geofences.length} ZONES`} tone="accent" />
        </View>
        <View
          style={[
            styles.mapCanvas,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}>
          {geofences.map((g, idx) => {
            const leftPct = 18 + ((idx * 27) % 62);
            const topPct = 22 + ((idx * 29) % 52);
            return (
              <View
                key={g.id}
                style={[styles.zonePin, { left: `${leftPct}%`, top: `${topPct}%` }]}>
                <View
                  style={[
                    styles.zoneCircle,
                    {
                      borderColor: g.is_active ? colors.primary : colors.textMuted,
                      backgroundColor: g.is_active ? `${colors.primary}22` : `${colors.textMuted}22`,
                    },
                  ]}>
                  <Text style={[styles.zonePinText, { color: colors.text }]} numberOfLines={1}>
                    {g.name}
                  </Text>
                </View>
              </View>
            );
          })}
          {vehicles.slice(0, 4).map((v, idx) => (
            <View
              key={v.id}
              style={[
                styles.vehDot,
                {
                  left: `${25 + ((idx * 21) % 55)}%`,
                  top: `${30 + ((idx * 25) % 45)}%`,
                  backgroundColor: v.is_online ? colors.accent : colors.textMuted,
                },
              ]}
            />
          ))}
        </View>
      </Card>

      <SectionTitle title="Configured Geofences" />

      {geofences.length === 0 ? (
        <EmptyState
          icon="scan-circle-outline"
          title="No Geofences Configured"
          message="Add a geofence zone above or sync with your Django tracker server."
        />
      ) : null}

      {geofences.map((g) => (
        <Card key={g.id}>
          <View style={styles.row}>
            <View style={styles.flex1}>
              <Text style={[styles.name, { color: colors.text }]}>{g.name}</Text>
              <Text style={[styles.coords, { color: colors.textSecondary }]}>
                Center Coords: {g.latitude.toFixed(5)}, {g.longitude.toFixed(5)} • Radius:{' '}
                {g.radius_meters}m
              </Text>
            </View>
            <StatusBadge
              label={g.is_active ? 'ACTIVE' : 'PAUSED'}
              tone={g.is_active ? 'success' : 'muted'}
            />
          </View>

          <View style={[styles.insideBox, { backgroundColor: colors.backgroundElevated }]}>
            <Text style={[styles.insideText, { color: colors.textSecondary }]}>
              Vehicles Inside:{' '}
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {g.vehicles_inside.length > 0 ? g.vehicles_inside.join(', ') : 'None'}
              </Text>
            </Text>
          </View>

          <View style={[styles.actionRow, { borderTopColor: colors.border }]}>
            <Pressable
              onPress={() => openEditModal(g)}
              style={[styles.btn, { backgroundColor: `${colors.accent}20` }]}>
              <Ionicons name="create-outline" size={15} color={colors.accent} />
              <Text style={[styles.btnText, { color: colors.accent }]}>Edit</Text>
            </Pressable>
            <Pressable
              onPress={() => toggleGeofenceActive(g.id)}
              style={[styles.btn, { backgroundColor: `${colors.primary}20` }]}>
              <Ionicons name="power-outline" size={15} color={colors.primary} />
              <Text style={[styles.btnText, { color: colors.primary }]}>
                {g.is_active ? 'Pause' : 'Activate'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                Alert.alert('Delete Geofence', `Remove "${g.name}"?`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => deleteGeofence(g.id) },
                ])
              }
              style={[styles.btn, { backgroundColor: `${colors.danger}20` }]}>
              <Ionicons name="trash-outline" size={15} color={colors.danger} />
              <Text style={[styles.btnText, { color: colors.danger }]}>Delete</Text>
            </Pressable>
          </View>
        </Card>
      ))}

      <Modal visible={editModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Edit {editingZone?.name}
              </Text>
              <Pressable onPress={() => setEditModalOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>
            {editError ? (
              <Text style={{ color: colors.danger, fontSize: 13 }}>{editError}</Text>
            ) : null}
            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Zone Name *"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.inlineInput,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <View style={styles.twoCol}>
              <TextInput
                value={editLat}
                onChangeText={setEditLat}
                placeholder="Latitude"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                style={[
                  styles.inlineInput,
                  styles.flex1,
                  { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                ]}
              />
              <TextInput
                value={editLng}
                onChangeText={setEditLng}
                placeholder="Longitude"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                style={[
                  styles.inlineInput,
                  styles.flex1,
                  { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                ]}
              />
            </View>
            <TextInput
              value={editRadius}
              onChangeText={setEditRadius}
              placeholder="Radius (meters)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              style={[
                styles.inlineInput,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
            <Pressable
              onPress={handleSaveEdit}
              style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.primaryBtnText}>Update Geofence</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  sectionHeader: { fontSize: 15, fontWeight: '700' },
  inlineGrid: { gap: 10 },
  inlineInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  flex1: { flex: 1, gap: 2 },
  primaryBtn: {
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  mapHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mapCanvas: {
    height: 170,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  zonePin: { position: 'absolute' },
  zoneCircle: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  zonePinText: { fontSize: 11, fontWeight: '700' },
  vehDot: { position: 'absolute', width: 10, height: 10, borderRadius: 5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  name: { fontSize: 15, fontWeight: '700' },
  coords: { fontSize: 12 },
  insideBox: { padding: 10, borderRadius: 8 },
  insideText: { fontSize: 12 },
  actionRow: { flexDirection: 'row', gap: 10, paddingTop: 10, borderTopWidth: 1 },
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
