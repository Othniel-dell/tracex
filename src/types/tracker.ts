export type LoginPortalRole = 'fleet_manager' | 'admin' | 'driver';
export type AccountRole = 'admin' | 'driver';
export type AccountStatus = 'pending' | 'approved' | 'suspended';

export interface AuthSession {
  username: string;
  fullName: string;
  email: string;
  role: AccountRole;
  portalRole: LoginPortalRole;
  serverUrl: string;
  loggedInAt: string;
}

export interface Vehicle {
  id: number;
  plate_number: string;
  name: string;
  imei: string;
  driver: string;
  is_online: boolean;
  latitude: number | null;
  longitude: number | null;
  speed: number;
  angle: number;
  heading_label: string;
  satellites: number;
  ignition: boolean;
  battery_voltage: number | null;
  internal_battery_voltage: number | null;
  fuel_level: number | null;
  distance_km: number;
  location_name: string;
  last_seen: string | null;
  last_seen_ago: string;
  last_seen_seconds: number | null;
}

export interface AlertItem {
  id: number;
  plate_number: string;
  imei?: string;
  alert_type:
    | 'overspeed'
    | 'geofence_exit'
    | 'geofence_enter'
    | 'ignition_on'
    | 'ignition_off'
    | 'low_battery'
    | 'low_fuel'
    | 'maintenance_due'
    | 'report_summary';
  title: string;
  message: string;
  latitude?: number | null;
  longitude?: number | null;
  is_resolved: boolean;
  time_ago: string;
  created_at?: string;
}

export interface ActivityItem {
  plate_number: string;
  speed: number;
  ignition: boolean;
  time_ago: string;
  location: string;
}

export interface DriverItem {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  email: string;
  status: AccountStatus;
  assigned_vehicles: string[];
  is_active: boolean;
}

export interface TripItem {
  vehicle_id: number;
  plate_number: string;
  imei: string;
  driver: string;
  status: 'Active' | 'Completed';
  points_count: number;
  distance_km: number;
  max_speed: number;
  avg_speed: number;
  duration_mins: number;
  start_time: string;
  end_time: string;
  start_coords: string;
  end_coords: string;
  route: [number, number][];
}

export interface GeofenceItem {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  is_active: boolean;
  vehicles_inside: string[];
  created_at: string;
}

export interface MaintenanceItem {
  id: number;
  vehicle_id: number;
  plate_number: string;
  service_type: string;
  due_date: string;
  status: 'scheduled' | 'overdue' | 'completed';
  notes: string;
}

export interface DeviceItem {
  id: number;
  imei: string;
  plate_number: string;
  name: string;
  is_online: boolean;
  satellites: number;
  battery_voltage: number | null;
  external_voltage: number | null;
  ignition: boolean;
  gsm_signal: number | null;
  odometer_km: number | null;
  last_seen_ago: string;
}

export interface AccountUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  role: AccountRole;
  status: AccountStatus;
  is_active: boolean;
}

export interface ReportRow {
  plate_number: string;
  imei: string;
  status: 'Online' | 'Offline';
  distance_km: number;
  records_count: number;
  alerts_count: number;
  last_speed: number;
  last_seen_ago: string;
}
