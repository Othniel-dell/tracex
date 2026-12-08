import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTracker } from '@/context/TrackerContext';
import type { LoginPortalRole } from '@/types/tracker';

const PORTAL_ROLES: {
  id: LoginPortalRole;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    id: 'fleet_manager',
    title: 'Fleet Manager',
    subtitle: 'Authorized Only',
    icon: 'people-outline',
  },
  {
    id: 'admin',
    title: 'System Admin',
    subtitle: 'Secure Portal',
    icon: 'shield-checkmark-outline',
  },
  {
    id: 'driver',
    title: 'Driver / Dispatch',
    subtitle: 'Quick Sign-In',
    icon: 'key-outline',
  },
];

export default function LoginScreen() {
  const { signIn, serverUrl: storedServerUrl } = useTracker();

  const [portalRole, setPortalRole] = useState<LoginPortalRole>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [customServerUrl, setCustomServerUrl] = useState<string | null>(null);
  const serverUrl = customServerUrl ?? storedServerUrl;
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    setError(null);
    setLoading(true);
    const res = await signIn({
      username,
      password,
      portalRole,
      serverUrl,
      rememberMe,
    });
    setLoading(false);

    if (!res.ok) {
      setError(res.error || 'Invalid username or password.');
      return;
    }

    if (portalRole === 'admin') {
      router.replace('/admin');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
            {/* Brand Logo */}
            <View style={styles.logoRow}>
              <Image
                source={require('@/assets/images/tracex-logo.png')}
                style={styles.logoImage}
              />
              <Text style={styles.logoText}>TraceX Tracker</Text>
            </View>

            <View style={styles.titleBlock}>
              <Text style={styles.title}>SIGN IN TO YOUR ACCOUNT</Text>
              <Text style={styles.subtitle}>Access the Fleet Management Portal</Text>
            </View>

            {/* Frosted Card */}
            <View style={styles.card}>
              {/* Role Selection Blocks */}
              <View style={styles.roleGrid}>
                {PORTAL_ROLES.map((item) => {
                  const active = portalRole === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setPortalRole(item.id)}
                      style={[styles.roleBox, active && styles.roleBoxActive]}>
                      <Ionicons
                        name={item.icon}
                        size={20}
                        color={active ? '#20c997' : '#8fa0b5'}
                      />
                      <Text style={[styles.roleTitle, active && styles.roleTitleActive]}>
                        {item.title}
                      </Text>
                      <Text style={styles.roleSub}>{item.subtitle}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {error ? (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={16} color="#ef4444" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {/* Username */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Username or Email</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="person-outline" size={18} color="#64748b" />
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="Username or Email"
                    placeholderTextColor="#64748b"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.input}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="lock-closed-outline" size={18} color="#64748b" />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Password"
                    placeholderTextColor="#64748b"
                    secureTextEntry={!showPassword}
                    style={styles.input}
                  />
                  <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                    <Ionicons
                      name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                      size={18}
                      color="#8fa0b5"
                    />
                  </Pressable>
                </View>
              </View>

              {/* Server URL toggle */}
              <Pressable
                onPress={() => setShowServerConfig((v) => !v)}
                style={styles.serverToggle}>
                <Ionicons name="server-outline" size={14} color="#20c997" />
                <Text style={styles.serverToggleText}>
                  {showServerConfig ? 'Hide Tracker Server URL' : 'Configure Tracker Server URL'}
                </Text>
              </Pressable>

              {showServerConfig && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Django Tracker API Base URL</Text>
                  <View style={styles.inputWrap}>
                    <Ionicons name="globe-outline" size={18} color="#64748b" />
                    <TextInput
                      value={serverUrl}
                      onChangeText={setCustomServerUrl}
                      placeholder="http://192.168.100.34:8000"
                      placeholderTextColor="#64748b"
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={styles.input}
                    />
                  </View>
                </View>
              )}

              {/* Remember me */}
              <View style={styles.utilsRow}>
                <View style={styles.rememberRow}>
                  <Switch
                    value={rememberMe}
                    onValueChange={setRememberMe}
                    trackColor={{ false: '#1e293b', true: '#1982ff' }}
                    thumbColor="#ffffff"
                  />
                  <Text style={styles.rememberText}>Remember me on this device</Text>
                </View>
              </View>

              {/* Sign In Button */}
              <Pressable
                onPress={handleSignIn}
                disabled={loading}
                style={({ pressed }) => [
                  styles.signInBtn,
                  pressed && { opacity: 0.9 },
                  loading && { opacity: 0.7 },
                ]}>
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.signInText}>SIGN IN</Text>
                )}
              </Pressable>

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>LOCAL / SERVER SYNC</Text>
                <View style={styles.dividerLine} />
              </View>

              <Text style={styles.hintText}>
                Authenticates directly against your T25/FMB920 Django tracker server.
              </Text>
            </View>

            <Text style={styles.footerText}>© 2026 TraceX Tracker System • Version 1.0.0</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: {
    flex: 1,
    backgroundColor: '#0a1220',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    gap: 18,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoImage: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  titleBlock: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 13,
    color: '#8fa0b5',
  },
  card: {
    width: '100%',
    backgroundColor: '#101a2c',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 20,
    gap: 14,
  },
  roleGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  roleBox: {
    flex: 1,
    backgroundColor: 'rgba(10, 18, 32, 0.7)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 4,
  },
  roleBoxActive: {
    borderColor: '#20c997',
    backgroundColor: 'rgba(32, 201, 151, 0.1)',
  },
  roleTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#cbd5e1',
    textAlign: 'center',
  },
  roleTitleActive: {
    color: '#ffffff',
  },
  roleSub: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 13,
    flex: 1,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#cbd5e1',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0a1220',
    borderWidth: 1,
    borderColor: '#1f2d47',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
  },
  serverToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  serverToggleText: {
    color: '#20c997',
    fontSize: 12,
    fontWeight: '600',
  },
  utilsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rememberText: {
    color: '#94a3b8',
    fontSize: 12,
  },
  signInBtn: {
    backgroundColor: '#1982ff',
    borderRadius: 10,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  signInText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  dividerText: {
    fontSize: 10,
    color: '#64748b',
    letterSpacing: 1,
    fontWeight: '700',
  },
  hintText: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 16,
  },
  footerText: {
    fontSize: 11,
    color: '#475569',
    textAlign: 'center',
  },
});
