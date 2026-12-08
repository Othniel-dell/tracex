import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Card, ScreenShell, StatusBadge } from '@/components/tracker-ui';
import { useTracker } from '@/context/TrackerContext';

export default function SettingsScreen() {
  const {
    colors,
    themeMode,
    toggleTheme,
    serverUrl,
    setServerUrl,
    refreshAll,
    connectionStatus,
    changePassword,
    signOut,
  } = useTracker();

  // Change Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMessage, setPwMessage] = useState<string | null>(null);

  // Date & Time
  const [timezone, setTimezone] = useState<'Africa/Accra' | 'UTC' | 'Africa/Kigali'>(
    'Africa/Accra'
  );
  const [timeFormat, setTimeFormat] = useState<'24h' | '12h'>('24h');
  const [now, setNow] = useState(() => new Date());

  // Notifications
  const [pushEnabled, setPushEnabled] = useState(true);
  const [overspeedEnabled, setOverspeedEnabled] = useState(true);
  const [lowFuelEnabled, setLowFuelEnabled] = useState(true);

  // Backend Server
  const [urlInput, setUrlInput] = useState(serverUrl);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const formattedClock = now.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: timeFormat === '12h',
  });

  const handleUpdatePassword = async () => {
    setPwMessage(null);
    if (!currentPassword || !newPassword) {
      setPwMessage('Please fill in all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMessage('New passwords do not match.');
      return;
    }
    const res = await changePassword(currentPassword, newPassword);
    if (!res.ok) {
      setPwMessage(res.error || 'Could not update password.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    Alert.alert('Password Updated', 'Your account password has been updated.');
  };

  const handleSaveServer = async () => {
    await setServerUrl(urlInput);
    await refreshAll();
    Alert.alert('Server Updated', `Sync attempted against ${urlInput}`);
  };

  return (
    <ScreenShell
      title="Account & System Settings"
      subtitle="Manage password, date & time display, and live push notifications"
      showBack>
      {/* Change Password Card matching web app */}
      <Card>
        <View style={styles.cardHeaderRow}>
          <Ionicons name="lock-closed" size={18} color={colors.primary} />
          <Text style={[styles.cardTitle, { color: colors.text }]}>Change Password</Text>
        </View>
        <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
          Update your account password securely
        </Text>

        {pwMessage ? (
          <Text style={{ color: colors.danger, fontSize: 12 }}>{pwMessage}</Text>
        ) : null}

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Current Password</Text>
        <TextInput
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Enter current password"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
          ]}
        />

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
          New Password (min 6 characters)
        </Text>
        <TextInput
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="Enter new password"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
          ]}
        />

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
          Confirm New Password
        </Text>
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Confirm new password"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
          ]}
        />

        <Pressable
          onPress={handleUpdatePassword}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.primaryBtnText}>Update Password</Text>
        </Pressable>
      </Card>

      {/* Date & Time Card matching web app */}
      <Card>
        <View style={styles.cardHeaderRow}>
          <Ionicons name="time" size={18} color={colors.accent} />
          <Text style={[styles.cardTitle, { color: colors.text }]}>Date & Time</Text>
        </View>
        <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
          Choose your preferred timezone and clock format
        </Text>

        <View
          style={[
            styles.previewBox,
            { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
          ]}>
          <View>
            <Text style={[styles.previewLabel, { color: colors.textMuted }]}>Live Preview</Text>
            <Text style={[styles.previewVal, { color: colors.text }]}>{formattedClock}</Text>
          </View>
          <StatusBadge label={timezone} tone="info" />
        </View>

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Timezone</Text>
        <View style={styles.chipRow}>
          {(['Africa/Accra', 'UTC', 'Africa/Kigali'] as const).map((tz) => (
            <Pressable
              key={tz}
              onPress={() => setTimezone(tz)}
              style={[
                styles.choiceChip,
                {
                  borderColor: timezone === tz ? colors.primary : colors.border,
                  backgroundColor: timezone === tz ? `${colors.primary}20` : colors.background,
                },
              ]}>
              <Text
                style={{
                  color: timezone === tz ? colors.primary : colors.textSecondary,
                  fontSize: 12,
                  fontWeight: '700',
                }}>
                {tz}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Time Format</Text>
        <View style={styles.chipRow}>
          {[
            { id: '24h' as const, label: '24-Hour (14:30:00)' },
            { id: '12h' as const, label: '12-Hour (02:30 PM)' },
          ].map((fmt) => (
            <Pressable
              key={fmt.id}
              onPress={() => setTimeFormat(fmt.id)}
              style={[
                styles.choiceChip,
                {
                  borderColor: timeFormat === fmt.id ? colors.primary : colors.border,
                  backgroundColor:
                    timeFormat === fmt.id ? `${colors.primary}20` : colors.background,
                },
              ]}>
              <Text
                style={{
                  color: timeFormat === fmt.id ? colors.primary : colors.textSecondary,
                  fontSize: 12,
                  fontWeight: '700',
                }}>
                {fmt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      {/* Notifications & Push Alerts matching web app */}
      <Card>
        <View style={styles.cardHeaderRow}>
          <Ionicons name="notifications" size={18} color={colors.warning} />
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Notifications & Push Alerts
          </Text>
        </View>
        <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
          Receive instant browser & mobile push notifications when alerts trigger
        </Text>

        <View style={styles.rowBetween}>
          <View style={styles.flex1}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>Push Notifications</Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Status: {pushEnabled ? 'enabled' : 'disabled'}
            </Text>
          </View>
          <Switch
            value={pushEnabled}
            onValueChange={setPushEnabled}
            trackColor={{ false: '#94a3b8', true: colors.accent }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.rowBetween}>
          <View style={styles.flex1}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>
              Overspeed Alerts (&gt; 80 km/h)
            </Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Push alert when a vehicle exceeds speed limit
            </Text>
          </View>
          <Switch
            value={overspeedEnabled}
            onValueChange={setOverspeedEnabled}
            trackColor={{ false: '#94a3b8', true: colors.primary }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.rowBetween}>
          <View style={styles.flex1}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>
              Low Fuel Alerts (&lt;= 20%)
            </Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Push alert when vehicle fuel drops below threshold
            </Text>
          </View>
          <Switch
            value={lowFuelEnabled}
            onValueChange={setLowFuelEnabled}
            trackColor={{ false: '#94a3b8', true: colors.primary }}
            thumbColor="#ffffff"
          />
        </View>
      </Card>

      {/* Tracker Backend & Theme */}
      <Card>
        <View style={styles.rowBetween}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Tracker Backend Server</Text>
          <StatusBadge
            label={connectionStatus.toUpperCase()}
            tone={
              connectionStatus === 'connected'
                ? 'success'
                : connectionStatus === 'connecting'
                  ? 'info'
                  : 'danger'
            }
          />
        </View>
        <TextInput
          value={urlInput}
          onChangeText={setUrlInput}
          placeholder="http://127.0.0.1:8000"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
          ]}
        />
        <Pressable
          onPress={handleSaveServer}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.primaryBtnText}>Save & Test Sync</Text>
        </Pressable>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.rowBetween}>
          <Text style={[styles.settingTitle, { color: colors.text }]}>Dark Mode</Text>
          <Switch
            value={themeMode === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ false: '#94a3b8', true: colors.primary }}
            thumbColor="#ffffff"
          />
        </View>
      </Card>

      <Pressable
        onPress={signOut}
        style={[
          styles.logoutBtn,
          { backgroundColor: `${colors.danger}1A`, borderColor: `${colors.danger}44` },
        ]}>
        <Ionicons name="log-out-outline" size={18} color={colors.danger} />
        <Text style={[styles.logoutText, { color: colors.danger }]}>Sign Out</Text>
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardSub: { fontSize: 12 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
  },
  primaryBtn: {
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  previewLabel: { fontSize: 11 },
  previewVal: { fontSize: 15, fontWeight: '700', marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choiceChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  flex1: { flex: 1 },
  settingTitle: { fontSize: 14, fontWeight: '700' },
  divider: { height: 1, marginVertical: 4 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 4,
  },
  logoutText: { fontSize: 14, fontWeight: '700' },
});
