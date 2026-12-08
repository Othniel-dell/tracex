import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { Colors, type ThemePalette } from '@/constants/theme';
import type {
  AccountRole,
  AccountStatus,
  AccountUser,
  ActivityItem,
  AlertItem,
  AuthSession,
  DeviceItem,
  DriverItem,
  GeofenceItem,
  LoginPortalRole,
  MaintenanceItem,
  ReportRow,
  TripItem,
  Vehicle,
} from '@/types/tracker';

const STORAGE_SESSION_KEY = 'tracex_auth_session_v1';
const STORAGE_THEME_KEY = 'tracex_theme_mode_v1';
const STORAGE_SERVER_KEY = 'tracex_server_url_v1';

function getDefaultServerUrl(): string {
  if (Platform.OS !== 'web') {
    const host = Constants.expoConfig?.hostUri?.split(':')[0];
    if (host) {
      return `http://${host}:8000`;
    }
  }
  return 'http://127.0.0.1:8000';
}

const DEFAULT_SERVER_URL = getDefaultServerUrl();

export interface LoginInput {
  username: string;
  password: string;
  portalRole: LoginPortalRole;
  serverUrl?: string;
  rememberMe?: boolean;
}

export interface CreateVehicleInput {
  plate_number: string;
  name: string;
  imei: string;
  driver?: string;
}

export interface UpdateVehicleInput {
  plate_number: string;
  name: string;
  imei: string;
  fuel_level?: number | null;
  driver_id?: number | null;
}

export interface UpdateUserInput {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: AccountRole;
  status: AccountStatus;
}

export interface UpdateMaintenanceInput {
  service_type: string;
  due_date: string;
  status: MaintenanceItem['status'];
}

export interface CreateGeofenceInput {
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
}

export interface CreateMaintenanceInput {
  vehicle_id: number;
  service_type: string;
  due_date: string;
  status: 'scheduled' | 'overdue' | 'completed';
  notes: string;
}

export interface CreateUserInput {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: AccountRole;
  status: AccountStatus;
  password?: string;
}

interface TrackerContextValue {
  isHydrated: boolean;
  session: AuthSession | null;
  themeMode: 'dark' | 'light';
  colors: ThemePalette;
  toggleTheme: () => void;
  serverUrl: string;
  setServerUrl: (url: string) => Promise<void>;
  connectionStatus: 'connecting' | 'connected' | 'offline';
  lastError: string | null;
  isRefreshing: boolean;
  isMenuOpen: boolean;
  openMenu: () => void;
  closeMenu: () => void;
  vehicles: Vehicle[];
  alerts: AlertItem[];
  activities: ActivityItem[];
  drivers: DriverItem[];
  trips: TripItem[];
  geofences: GeofenceItem[];
  maintenance: MaintenanceItem[];
  devices: DeviceItem[];
  users: AccountUser[];
  reports: ReportRow[];
  unresolvedAlertCount: number;
  signIn: (input: LoginInput) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshAll: () => Promise<void>;
  createVehicle: (input: CreateVehicleInput) => Promise<{ ok: boolean; error?: string }>;
  updateVehicle: (
    vehicleId: number,
    input: UpdateVehicleInput
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteVehicle: (vehicleId: number) => Promise<void>;
  testVehiclePing: (vehicleId: number) => Promise<string>;
  updateFuelLevel: (vehicleId: number, fuelLevel: number) => Promise<void>;
  createGeofence: (input: CreateGeofenceInput) => Promise<{ ok: boolean; error?: string }>;
  updateGeofence: (
    geofenceId: number,
    input: CreateGeofenceInput
  ) => Promise<{ ok: boolean; error?: string }>;
  toggleGeofenceActive: (geofenceId: number) => Promise<void>;
  deleteGeofence: (geofenceId: number) => Promise<void>;
  resolveAlert: (alertId: number) => Promise<void>;
  generateReportAlert: () => Promise<string>;
  createMaintenance: (input: CreateMaintenanceInput) => Promise<{ ok: boolean; error?: string }>;
  updateMaintenance: (
    recordId: number,
    input: UpdateMaintenanceInput
  ) => Promise<{ ok: boolean; error?: string }>;
  updateMaintenanceStatus: (
    recordId: number,
    status: MaintenanceItem['status']
  ) => Promise<void>;
  deleteMaintenance: (recordId: number) => Promise<void>;
  createUser: (input: CreateUserInput) => Promise<{ ok: boolean; error?: string }>;
  updateUser: (
    userId: number,
    input: UpdateUserInput
  ) => Promise<{ ok: boolean; error?: string }>;
  updateUserStatus: (userId: number, status: AccountStatus) => Promise<void>;
  updateUserRole: (userId: number, role: AccountRole) => Promise<void>;
  deleteUser: (userId: number) => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

function normalizeServerUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

async function fetchJsonWithTimeout<T>(url: string, init?: RequestInit, timeoutMs = 5000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg =
        data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
          ? data.error
          : `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');
  const [serverUrl, setServerUrlState] = useState<string>(DEFAULT_SERVER_URL);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'offline'>(
    'offline'
  );
  const [lastError, setLastError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const openMenu = useCallback(() => setIsMenuOpen(true), []);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [drivers, setDrivers] = useState<DriverItem[]>([]);
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [geofences, setGeofences] = useState<GeofenceItem[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceItem[]>([]);
  const [devices, setDevices] = useState<DeviceItem[]>([]);
  const [users, setUsers] = useState<AccountUser[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [savedSession, savedTheme, savedServer] = await Promise.all([
          AsyncStorage.getItem(STORAGE_SESSION_KEY),
          AsyncStorage.getItem(STORAGE_THEME_KEY),
          AsyncStorage.getItem(STORAGE_SERVER_KEY),
        ]);
        if (!active) return;
        if (savedSession) {
          setSession(JSON.parse(savedSession) as AuthSession);
        }
        if (savedTheme === 'light' || savedTheme === 'dark') {
          setThemeMode(savedTheme);
        }
        if (savedServer) {
          const isLocalhost =
            savedServer.includes('127.0.0.1') || savedServer.includes('localhost');
          if (Platform.OS !== 'web' && isLocalhost) {
            setServerUrlState(DEFAULT_SERVER_URL);
            AsyncStorage.setItem(STORAGE_SERVER_KEY, DEFAULT_SERVER_URL).catch(() => {});
          } else {
            setServerUrlState(savedServer);
          }
        }
      } catch {
        // Ignore corrupt storage
      } finally {
        if (active) setIsHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const colors = themeMode === 'dark' ? Colors.dark : Colors.light;

  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem(STORAGE_THEME_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const setServerUrl = useCallback(async (url: string) => {
    const cleaned = normalizeServerUrl(url) || DEFAULT_SERVER_URL;
    setServerUrlState(cleaned);
    await AsyncStorage.setItem(STORAGE_SERVER_KEY, cleaned).catch(() => {});
  }, []);

  const refreshAll = useCallback(async () => {
    setIsRefreshing(true);
    setConnectionStatus((prev) => (prev === 'connected' ? 'connected' : 'connecting'));
    const base = normalizeServerUrl(serverUrl);
    try {
      const liveData = await fetchJsonWithTimeout<{
        vehicles?: Vehicle[];
        alerts?: AlertItem[];
        recent_activity?: ActivityItem[];
      }>(`${base}/api/live-vehicles/`);

      setVehicles(liveData.vehicles ?? []);
      setActivities(liveData.recent_activity ?? []);

      const [
        driversRes,
        tripsRes,
        geofencesRes,
        alertsRes,
        reportsRes,
        maintRes,
        devicesRes,
        usersRes,
      ] = await Promise.allSettled([
        fetchJsonWithTimeout<{ drivers: DriverItem[] }>(`${base}/api/drivers/`),
        fetchJsonWithTimeout<{ trips: TripItem[] }>(`${base}/api/trips/`),
        fetchJsonWithTimeout<{ geofences: GeofenceItem[] }>(`${base}/api/geofences/`),
        fetchJsonWithTimeout<{ alerts: AlertItem[] }>(`${base}/api/alerts/`),
        fetchJsonWithTimeout<{ vehicles: ReportRow[] }>(`${base}/api/reports/`),
        fetchJsonWithTimeout<{ records: MaintenanceItem[] }>(`${base}/api/maintenance/`),
        fetchJsonWithTimeout<{ devices: DeviceItem[] }>(`${base}/api/devices/`),
        fetchJsonWithTimeout<{ users: AccountUser[] }>(`${base}/api/users/`),
      ]);

      if (driversRes.status === 'fulfilled') setDrivers(driversRes.value.drivers ?? []);
      if (tripsRes.status === 'fulfilled') setTrips(tripsRes.value.trips ?? []);
      if (geofencesRes.status === 'fulfilled') setGeofences(geofencesRes.value.geofences ?? []);
      if (alertsRes.status === 'fulfilled') {
        setAlerts(alertsRes.value.alerts ?? []);
      } else if (liveData.alerts) {
        setAlerts(liveData.alerts);
      }
      if (reportsRes.status === 'fulfilled') setReports(reportsRes.value.vehicles ?? []);
      if (maintRes.status === 'fulfilled') setMaintenance(maintRes.value.records ?? []);
      if (devicesRes.status === 'fulfilled') setDevices(devicesRes.value.devices ?? []);
      if (usersRes.status === 'fulfilled') setUsers(usersRes.value.users ?? []);

      setConnectionStatus('connected');
      setLastError(null);
    } catch (err) {
      setConnectionStatus('offline');
      setLastError(err instanceof Error ? err.message : 'Unable to reach tracker server');
    } finally {
      setIsRefreshing(false);
    }
  }, [serverUrl]);

  // Auto-sync full dataset every 1 minute and live vehicle positions every 10 seconds
  useEffect(() => {
    if (!isHydrated || !session) return;
    const initialTimer = setTimeout(() => {
      refreshAll().catch(() => {});
    }, 0);

    const liveIntervalId = setInterval(() => {
      const base = normalizeServerUrl(serverUrl);
      fetchJsonWithTimeout<{
        vehicles?: Vehicle[];
        alerts?: AlertItem[];
        recent_activity?: ActivityItem[];
      }>(`${base}/api/live-vehicles/`)
        .then((liveData) => {
          setVehicles(liveData.vehicles ?? []);
          if (liveData.recent_activity) {
            setActivities(liveData.recent_activity);
          }
          setConnectionStatus('connected');
          setLastError(null);
        })
        .catch(() => {});
    }, 10000);

    const fullIntervalId = setInterval(() => {
      refreshAll().catch(() => {});
    }, 60000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(liveIntervalId);
      clearInterval(fullIntervalId);
    };
  }, [isHydrated, refreshAll, serverUrl, session]);

  const signIn = useCallback(
    async ({ username, password, portalRole, serverUrl: customUrl, rememberMe = true }: LoginInput) => {
      const cleanUser = username.trim();
      if (!cleanUser || !password) {
        return { ok: false, error: 'Please enter both username/email and password.' };
      }

      const activeServer = normalizeServerUrl(customUrl || serverUrl) || DEFAULT_SERVER_URL;
      if (customUrl) {
        await setServerUrl(activeServer);
      }

      try {
        const usersPayload = await fetchJsonWithTimeout<{ users?: AccountUser[] }>(
          `${activeServer}/api/users/`,
          undefined,
          4000
        );
        const serverUsers = usersPayload.users ?? [];
        const matched = serverUsers.find(
          (u) =>
            u.username.toLowerCase() === cleanUser.toLowerCase() ||
            u.email.toLowerCase() === cleanUser.toLowerCase()
        );

        if (serverUsers.length > 0 && !matched) {
          return { ok: false, error: `Account "${cleanUser}" was not found on the tracker server.` };
        }
        if (matched && matched.status === 'suspended') {
          return { ok: false, error: 'This account is suspended. Contact an administrator.' };
        }

        const mappedRole: AccountRole =
          matched?.role === 'admin' || portalRole === 'admin' || portalRole === 'fleet_manager'
            ? 'admin'
            : 'driver';

        const nextSession: AuthSession = {
          username: matched?.username ?? cleanUser,
          fullName:
            matched?.full_name ??
            (portalRole === 'admin'
              ? 'System Administrator'
              : portalRole === 'fleet_manager'
                ? 'Fleet Manager'
                : cleanUser),
          email: matched?.email ?? (cleanUser.includes('@') ? cleanUser : ''),
          role: mappedRole,
          portalRole,
          serverUrl: activeServer,
          loggedInAt: new Date().toISOString(),
        };

        setSession(nextSession);
        setConnectionStatus('connected');
        setLastError(null);
        if (rememberMe) {
          await AsyncStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(nextSession)).catch(() => {});
        }
        refreshAll().catch(() => {});
        return { ok: true };
      } catch {
        setConnectionStatus('offline');
        return {
          ok: false,
          error: `Cannot reach tracker server at ${activeServer}. Make sure the Django server is running and reachable.`,
        };
      }
    },
    [refreshAll, serverUrl, setServerUrl]
  );

  const signOut = useCallback(async () => {
    setSession(null);
    setVehicles([]);
    setAlerts([]);
    setActivities([]);
    setDrivers([]);
    setTrips([]);
    setGeofences([]);
    setMaintenance([]);
    setDevices([]);
    setUsers([]);
    setReports([]);
    setConnectionStatus('offline');
    await AsyncStorage.removeItem(STORAGE_SESSION_KEY).catch(() => {});
  }, []);

  const createVehicle = useCallback(
    async (input: CreateVehicleInput) => {
      const plate = input.plate_number.trim().toUpperCase();
      const imei = input.imei.trim();
      if (!plate || !imei) {
        return { ok: false, error: 'Plate number and IMEI are required.' };
      }
      try {
        await fetchJsonWithTimeout(`${normalizeServerUrl(serverUrl)}/api/vehicles/create/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plate_number: plate,
            name: input.name.trim(),
            imei,
          }),
        });
        await refreshAll();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to create vehicle on server',
        };
      }
    },
    [refreshAll, serverUrl]
  );

  const updateVehicle = useCallback(
    async (vehicleId: number, input: UpdateVehicleInput) => {
      const plate = input.plate_number.trim().toUpperCase();
      const imei = input.imei.trim();
      if (!plate || !imei) {
        return { ok: false, error: 'Plate number and IMEI are required.' };
      }
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/vehicles/${vehicleId}/update/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              plate_number: plate,
              name: input.name.trim(),
              imei,
              fuel_level: input.fuel_level ?? undefined,
              driver_id: input.driver_id,
            }),
          }
        );
        await refreshAll();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to update vehicle',
        };
      }
    },
    [refreshAll, serverUrl]
  );

  const deleteVehicle = useCallback(
    async (vehicleId: number) => {
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/vehicles/${vehicleId}/delete/`,
          { method: 'POST' }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [refreshAll, serverUrl]
  );

  const testVehiclePing = useCallback(
    async (vehicleId: number) => {
      try {
        const res = await fetchJsonWithTimeout<{ message?: string }>(
          `${normalizeServerUrl(serverUrl)}/api/vehicles/${vehicleId}/test-ping/`,
          { method: 'POST' }
        );
        await refreshAll();
        return res.message || 'Test ping sent to FMB920 device.';
      } catch (err) {
        return err instanceof Error ? err.message : 'Failed to send test ping.';
      }
    },
    [refreshAll, serverUrl]
  );

  const updateFuelLevel = useCallback(
    async (vehicleId: number, fuelLevel: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(fuelLevel)));
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/vehicles/${vehicleId}/fuel/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fuel_level: clamped }),
          }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [refreshAll, serverUrl]
  );

  const createGeofence = useCallback(
    async (input: CreateGeofenceInput) => {
      if (!input.name.trim()) {
        return { ok: false, error: 'Geofence name is required.' };
      }
      try {
        await fetchJsonWithTimeout(`${normalizeServerUrl(serverUrl)}/api/geofences/create/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        await refreshAll();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to create geofence',
        };
      }
    },
    [refreshAll, serverUrl]
  );

  const updateGeofence = useCallback(
    async (geofenceId: number, input: CreateGeofenceInput) => {
      if (!input.name.trim()) {
        return { ok: false, error: 'Geofence name is required.' };
      }
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/geofences/${geofenceId}/update/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
          }
        );
        await refreshAll();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to update geofence',
        };
      }
    },
    [refreshAll, serverUrl]
  );

  const toggleGeofenceActive = useCallback(
    async (geofenceId: number) => {
      const target = geofences.find((g) => g.id === geofenceId);
      if (!target) return;
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/geofences/${geofenceId}/update/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ is_active: !target.is_active }),
          }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [geofences, refreshAll, serverUrl]
  );

  const deleteGeofence = useCallback(
    async (geofenceId: number) => {
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/geofences/${geofenceId}/delete/`,
          { method: 'POST' }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [refreshAll, serverUrl]
  );

  const resolveAlert = useCallback(
    async (alertId: number) => {
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/alerts/${alertId}/resolve/`,
          { method: 'POST' }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [refreshAll, serverUrl]
  );

  const generateReportAlert = useCallback(async () => {
    try {
      await fetchJsonWithTimeout(`${normalizeServerUrl(serverUrl)}/api/reports/generate-alert/`, {
        method: 'POST',
      });
      await refreshAll();
      return 'Fleet report summary alert generated.';
    } catch (err) {
      return err instanceof Error ? err.message : 'Failed to generate report alert.';
    }
  }, [refreshAll, serverUrl]);

  const createMaintenance = useCallback(
    async (input: CreateMaintenanceInput) => {
      if (!input.service_type.trim()) {
        return { ok: false, error: 'Service type is required.' };
      }
      try {
        await fetchJsonWithTimeout(`${normalizeServerUrl(serverUrl)}/api/maintenance/create/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        await refreshAll();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to create maintenance record',
        };
      }
    },
    [refreshAll, serverUrl]
  );

  const updateMaintenance = useCallback(
    async (recordId: number, input: UpdateMaintenanceInput) => {
      if (!input.service_type.trim()) {
        return { ok: false, error: 'Service type is required.' };
      }
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/maintenance/${recordId}/update/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              service_type: input.service_type.trim(),
              due_date: input.due_date.trim() || null,
              status: input.status,
            }),
          }
        );
        await refreshAll();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to update maintenance record',
        };
      }
    },
    [refreshAll, serverUrl]
  );

  const updateMaintenanceStatus = useCallback(
    async (recordId: number, status: MaintenanceItem['status']) => {
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/maintenance/${recordId}/update/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
          }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [refreshAll, serverUrl]
  );

  const deleteMaintenance = useCallback(
    async (recordId: number) => {
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/maintenance/${recordId}/delete/`,
          { method: 'POST' }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [refreshAll, serverUrl]
  );

  const createUser = useCallback(
    async (input: CreateUserInput) => {
      if (!input.username.trim()) {
        return { ok: false, error: 'Username is required.' };
      }
      try {
        await fetchJsonWithTimeout(`${normalizeServerUrl(serverUrl)}/api/users/create/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        await refreshAll();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to create user',
        };
      }
    },
    [refreshAll, serverUrl]
  );

  const updateUser = useCallback(
    async (userId: number, input: UpdateUserInput) => {
      if (!input.username.trim()) {
        return { ok: false, error: 'Username is required.' };
      }
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/users/${userId}/update/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: input.username.trim(),
              first_name: input.first_name.trim(),
              last_name: input.last_name.trim(),
              email: input.email.trim(),
              phone: input.phone.trim(),
              role: input.role,
              status: input.status,
            }),
          }
        );
        await refreshAll();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to update user',
        };
      }
    },
    [refreshAll, serverUrl]
  );

  const updateUserStatus = useCallback(
    async (userId: number, status: AccountStatus) => {
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/users/${userId}/update/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
          }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [refreshAll, serverUrl]
  );

  const updateUserRole = useCallback(
    async (userId: number, role: AccountRole) => {
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/users/${userId}/update/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role }),
          }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [refreshAll, serverUrl]
  );

  const deleteUser = useCallback(
    async (userId: number) => {
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/users/${userId}/delete/`,
          { method: 'POST' }
        );
        await refreshAll();
      } catch {
        // Ignore
      }
    },
    [refreshAll, serverUrl]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      try {
        await fetchJsonWithTimeout(
          `${normalizeServerUrl(serverUrl)}/api/account/change-password/`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              current_password: currentPassword,
              new_password: newPassword,
            }),
          }
        );
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to update password',
        };
      }
    },
    [serverUrl]
  );

  const unresolvedAlertCount = useMemo(
    () => alerts.filter((a) => !a.is_resolved).length,
    [alerts]
  );

  const value = useMemo<TrackerContextValue>(
    () => ({
      isHydrated,
      session,
      themeMode,
      colors,
      toggleTheme,
      serverUrl,
      setServerUrl,
      connectionStatus,
      lastError,
      isRefreshing,
      isMenuOpen,
      openMenu,
      closeMenu,
      vehicles,
      alerts,
      activities,
      drivers,
      trips,
      geofences,
      maintenance,
      devices,
      users,
      reports,
      unresolvedAlertCount,
      signIn,
      signOut,
      refreshAll,
      createVehicle,
      updateVehicle,
      deleteVehicle,
      testVehiclePing,
      updateFuelLevel,
      createGeofence,
      updateGeofence,
      toggleGeofenceActive,
      deleteGeofence,
      resolveAlert,
      generateReportAlert,
      createMaintenance,
      updateMaintenance,
      updateMaintenanceStatus,
      deleteMaintenance,
      createUser,
      updateUser,
      updateUserStatus,
      updateUserRole,
      deleteUser,
      changePassword,
    }),
    [
      isHydrated,
      session,
      themeMode,
      colors,
      toggleTheme,
      serverUrl,
      setServerUrl,
      connectionStatus,
      lastError,
      isRefreshing,
      isMenuOpen,
      openMenu,
      closeMenu,
      vehicles,
      alerts,
      activities,
      drivers,
      trips,
      geofences,
      maintenance,
      devices,
      users,
      reports,
      unresolvedAlertCount,
      signIn,
      signOut,
      refreshAll,
      createVehicle,
      updateVehicle,
      deleteVehicle,
      testVehiclePing,
      updateFuelLevel,
      createGeofence,
      updateGeofence,
      toggleGeofenceActive,
      deleteGeofence,
      resolveAlert,
      generateReportAlert,
      createMaintenance,
      updateMaintenance,
      updateMaintenanceStatus,
      deleteMaintenance,
      createUser,
      updateUser,
      updateUserStatus,
      updateUserRole,
      deleteUser,
      changePassword,
    ]
  );

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker() {
  const ctx = useContext(TrackerContext);
  if (!ctx) {
    throw new Error('useTracker must be used inside TrackerProvider');
  }
  return ctx;
}
