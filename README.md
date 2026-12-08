# TraceX — GPS & Fleet Management App

**TraceX** is an Expo / React Native (SDK 58) mobile and web application built for the `GPS-T25-FMB920` Teltonika FMB920 fleet tracking backend. It brings the full web portal experience—including real-time satellite maps, role-based login, fleet operations, and administration—to iOS, Android, and Web.

---

## Features

- **Branded Splash & Role-Based Login** (`src/app/_layout.tsx`, `src/app/login.tsx`)
  - Animated TraceX splash screen (`assets/images/tracex-logo.png`).
  - Role portal selector (**Fleet Manager**, **System Admin**, **Driver / Dispatch**), password visibility toggle, remember-me persistence, and configurable Django server URL.
- **Live Satellite Maps** (`src/components/satellite-map.tsx`)
  - **Web**: Interactive Leaflet map with **Esri World Imagery** satellite tiles, place/road labels, Street/Satellite switcher, and live `postMessage` marker updates.
  - **Mobile (iOS / Android)**: 3×3 Esri World Imagery satellite tile grid with WebMercator coordinate projection, `+`/`-` zoom controls, and live vehicle/geofence pins.
  - Polls `/api/live-vehicles/` every **10 seconds** for live GPS updates and performs a full fleet sync every **1 minute**.
- **Responsive Navigation** (`src/components/slide-drawer.tsx`, `src/components/tracker-ui.tsx`)
  - **Wide screens (`>= 960px`)**: Docked left sidebar matching the web portal.
  - **Mobile (`< 960px`)**: Slide-out hamburger drawer + safe-area-aware bottom navigation bar (**Dashboard**, **Live Map**, **Vehicles**, **Alerts**).
- **Full Fleet & Admin Modules**
  - **Dashboard** (`src/app/index.tsx`): 5 stat cards, live satellite tracking preview, recent alerts, vehicle/fuel status, top vehicles by distance, and quick actions.
  - **Live Tracking** (`src/app/live.tsx`): Live satellite map, status filters, telemetry details (speed, heading, satellites, ignition), and Test Ping.
  - **Vehicles** (`src/app/vehicles.tsx`): 5 stat cards, Vehicle Status, Fuel Overview, Alerts Summary, Quick Actions, and Add / Edit / Test Ping / Remove.
  - **Drivers** (`src/app/drivers.tsx`): Driver KPIs and Registered Drivers table/list with Edit, Approve/Suspend, and Remove.
  - **Trips** (`src/app/trips.tsx`): Telemetry-derived trip summaries, distance, duration, avg/max speed, and coordinates.
  - **Geofences** (`src/app/geofences.tsx`): Inline zone creation, live geofence satellite map, active/paused toggle, Edit, and Delete.
  - **Alerts** (`src/app/alerts.tsx`): Filterable alert feed (`ALL`, `UNRESOLVED`, `RESOLVED`, `OVERSPEED`) with one-tap resolution.
  - **Reports** (`src/app/reports.tsx`): Fleet telemetry summary and Generate Summary Alert.
  - **Maintenance** (`src/app/maintenance.tsx`): Inline service scheduling, status tracking (`scheduled`, `overdue`, `completed`), Edit, and Delete.
  - **Fuel Monitoring** (`src/app/fuel.tsx`): Inline fuel % updates, low-fuel threshold alerts (`<= 20%`), and estimated fuel usage.
  - **Device Management** (`src/app/devices.tsx`): Teltonika FMB920 IMEI diagnostics, GSM signal, battery/external voltage, odometer, and Test Ping.
  - **Users & Roles (Admin)** (`src/app/admin.tsx`): Inline user creation, role/status management, Edit, Approve/Suspend, and Delete.
  - **Account & System Settings** (`src/app/settings.tsx`): Change Password, Date & Time live preview, Push Alert toggles, Backend Server URL sync, Dark/Light mode, and Sign Out.

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Django Tracker Backend (`GPS-T25-FMB920`)

Run the Django server on all network interfaces so both web and mobile devices on your Wi-Fi can reach it:

```powershell
python manage.py runserver 0.0.0.0:8000
```

> **Windows Firewall note:** If connecting from a physical phone via Expo Go, ensure TCP port `8000` is allowed inbound in Windows Defender Firewall.

### 3. Start TraceX

```bash
npx expo start
```

- Press **`w`** to open in Web browser (`http://localhost:8081`).
- Scan the QR code with **Expo Go** on iOS/Android. On mobile, TraceX automatically detects your PC's LAN IP from Expo's host URI (you can also override it via **Configure Tracker Server URL** on the Login screen or in **Settings**).

---

## Useful Commands

```bash
npx expo start --clear   # Start Metro with cleared cache
npx tsc --noEmit         # Run TypeScript typecheck
npx expo lint            # Run ESLint
```
