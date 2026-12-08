import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTracker } from '@/context/TrackerContext';
import type { GeofenceItem, Vehicle } from '@/types/tracker';

interface SatelliteMapProps {
  vehicles: Vehicle[];
  geofences?: GeofenceItem[];
  height?: number;
  selectedVehicleId?: number | null;
  onSelectVehicle?: (id: number) => void;
  zoom?: number;
}

function latLngToWorldFraction(lat: number, lng: number, z: number) {
  const n = Math.pow(2, z);
  const x = ((lng + 180) / 360) * n;
  const clampedLat = Math.max(-85, Math.min(85, lat));
  const latRad = (clampedLat * Math.PI) / 180;
  const y =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

export default function SatelliteMap({
  vehicles,
  geofences = [],
  height = 240,
  selectedVehicleId,
  onSelectVehicle,
  zoom: initialZoom = 14,
}: SatelliteMapProps) {
  const { colors } = useTracker();
  const [nativeZoom, setNativeZoom] = useState(initialZoom);
  const [mapWidth, setMapWidth] = useState(340);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const center = useMemo(() => {
    const selected = vehicles.find(
      (v) => v.id === selectedVehicleId && v.latitude != null && v.longitude != null
    );
    if (selected && selected.latitude != null && selected.longitude != null) {
      return { lat: selected.latitude, lng: selected.longitude };
    }
    const firstWithCoords = vehicles.find((v) => v.latitude != null && v.longitude != null);
    if (
      firstWithCoords &&
      firstWithCoords.latitude != null &&
      firstWithCoords.longitude != null
    ) {
      return { lat: firstWithCoords.latitude, lng: firstWithCoords.longitude };
    }
    if (geofences.length > 0) {
      return { lat: geofences[0].latitude, lng: geofences[0].longitude };
    }
    return { lat: 5.6037, lng: -0.187 };
  }, [geofences, selectedVehicleId, vehicles]);

  const serializedPayload = useMemo(
    () => ({
      type: 'TRACEX_LIVE_UPDATE',
      vehicles: vehicles
        .filter((v) => v.latitude != null && v.longitude != null)
        .map((v) => ({
          id: v.id,
          plate: v.plate_number,
          name: v.name || 'Teltonika FMB920',
          lat: v.latitude,
          lng: v.longitude,
          speed: v.speed,
          online: v.is_online,
          ignition: v.ignition,
          driver: v.driver,
          location: v.location_name,
        })),
      geofences: geofences.map((g) => ({
        name: g.name,
        lat: g.latitude,
        lng: g.longitude,
        radius: g.radius_meters,
        active: g.is_active,
      })),
    }),
    [geofences, vehicles]
  );

  // Push live updates to Web Leaflet map without reloading iframe
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    try {
      iframeRef.current?.contentWindow?.postMessage(serializedPayload, '*');
    } catch {
      // Ignore if iframe not yet ready
    }
  }, [serializedPayload]);

  // Initial static HTML for Web Leaflet Satellite Map (only created once per mount)
  const [initialHtml] = useState(() => {
    const markersJson = JSON.stringify(serializedPayload.vehicles);
    const zonesJson = JSON.stringify(serializedPayload.geofences);

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #0a1220; }
    .veh-pin {
      display: flex; align-items: center; justify-content: center;
      width: 28px; height: 28px; border-radius: 50%;
      border: 2px solid #ffffff; color: #0a1220; font-weight: 800; font-size: 11px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.45);
    }
    .veh-label {
      background: rgba(17, 25, 42, 0.9); color: #f8fafc; padding: 2px 6px;
      border-radius: 4px; font-family: system-ui, sans-serif; font-size: 10px;
      font-weight: 700; white-space: nowrap; margin-top: 2px; border: 1px solid rgba(255,255,255,0.2);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const map = L.map('map', { zoomControl: true }).setView([${center.lat}, ${center.lng}], ${initialZoom});
    const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Esri Satellite'
    }).addTo(map);
    const labels = L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}').addTo(map);
    const street = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Esri Street'
    });
    L.control.layers({ 'Satellite': satellite, 'Street': street }, { 'Labels': labels }).addTo(map);

    const zoneLayer = L.layerGroup().addTo(map);
    const vehicleLayer = L.layerGroup().addTo(map);
    let hasFitted = false;

    function renderAll(vehicles, zones) {
      zoneLayer.clearLayers();
      vehicleLayer.clearLayers();
      const bounds = [];

      (zones || []).forEach(z => {
        const color = z.active ? '#1982ff' : '#64748b';
        L.circle([z.lat, z.lng], {
          radius: z.radius,
          color: color,
          fillColor: color,
          fillOpacity: 0.18,
          weight: 2
        }).bindPopup('<b>' + z.name + '</b><br/>Radius: ' + z.radius + 'm').addTo(zoneLayer);
        bounds.push([z.lat, z.lng]);
      });

      (vehicles || []).forEach(v => {
        const bg = !v.online ? '#64748b' : v.speed > 80 ? '#ef4444' : '#20c997';
        const icon = L.divIcon({
          className: '',
          html: '<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%)">' +
                '<div class="veh-pin" style="background:' + bg + '">▲</div>' +
                '<div class="veh-label">' + v.plate + '</div></div>',
          iconSize: [0, 0]
        });
        L.marker([v.lat, v.lng], { icon })
          .bindPopup('<b>' + v.plate + '</b> (' + v.name + ')<br/>Speed: ' + v.speed + ' km/h<br/>Driver: ' + v.driver + '<br/>' + v.location)
          .addTo(vehicleLayer);
        bounds.push([v.lat, v.lng]);
      });

      if (!hasFitted && bounds.length > 0) {
        hasFitted = true;
        if (bounds.length === 1) {
          map.setView(bounds[0], ${initialZoom});
        } else {
          map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
        }
      }
    }

    renderAll(${markersJson}, ${zonesJson});
    window.addEventListener('message', function(e) {
      if (e.data && e.data.type === 'TRACEX_LIVE_UPDATE') {
        renderAll(e.data.vehicles, e.data.geofences);
      }
    });
  </script>
</body>
</html>`;
  });

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.container,
          { height, borderColor: colors.border, backgroundColor: colors.background },
        ]}>
        <iframe
          ref={iframeRef}
          title="TraceX Live Satellite Map"
          srcDoc={initialHtml}
          style={{ width: '100%', height: '100%', border: 'none' }}
        />
      </View>
    );
  }

  // Native Mobile: 3x3 Esri World Imagery satellite tile grid with real WebMercator lat/lng pin projection
  const centerWorld = latLngToWorldFraction(center.lat, center.lng, nativeZoom);
  const centerTileX = Math.floor(centerWorld.x);
  const centerTileY = Math.floor(centerWorld.y);
  const tileSize = 256;

  // Offset so centerWorld sits at exact center of the container
  const centerPxInTileX = (centerWorld.x - centerTileX) * tileSize;
  const centerPxInTileY = (centerWorld.y - centerTileY) * tileSize;
  const gridLeft = mapWidth / 2 - (tileSize + centerPxInTileX);
  const gridTop = height / 2 - (tileSize + centerPxInTileY);

  const projectCoord = (lat: number, lng: number) => {
    const pt = latLngToWorldFraction(lat, lng, nativeZoom);
    const dx = (pt.x - centerWorld.x) * tileSize;
    const dy = (pt.y - centerWorld.y) * tileSize;
    return {
      left: mapWidth / 2 + dx,
      top: height / 2 + dy,
    };
  };

  const tileOffsets = [-1, 0, 1];

  return (
    <View
      onLayout={(e) => setMapWidth(e.nativeEvent.layout.width)}
      style={[
        styles.container,
        { height, borderColor: colors.border, backgroundColor: '#0a1220' },
      ]}>
      {/* 3x3 Satellite Tile Grid */}
      <View style={[styles.tileGrid, { left: gridLeft, top: gridTop }]}>
        {tileOffsets.map((dy) => (
          <View key={dy} style={styles.tileRow}>
            {tileOffsets.map((dx) => {
              const tx = centerTileX + dx;
              const ty = centerTileY + dy;
              const uri = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${nativeZoom}/${ty}/${tx}`;
              return (
                <Image
                  key={`${tx}-${ty}`}
                  source={{ uri }}
                  style={{ width: tileSize, height: tileSize }}
                  resizeMode="cover"
                />
              );
            })}
          </View>
        ))}
      </View>

      {/* Live & Satellite Badge */}
      <View style={[styles.satBadge, { backgroundColor: 'rgba(10, 18, 32, 0.85)' }]}>
        <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
        <Text style={styles.satBadgeText}>LIVE SATELLITE</Text>
      </View>

      {/* Zoom Controls */}
      <View style={styles.zoomControls}>
        <Pressable
          onPress={() => setNativeZoom((z) => Math.min(18, z + 1))}
          style={styles.zoomBtn}>
          <Ionicons name="add" size={16} color="#ffffff" />
        </Pressable>
        <Pressable
          onPress={() => setNativeZoom((z) => Math.max(4, z - 1))}
          style={styles.zoomBtn}>
          <Ionicons name="remove" size={16} color="#ffffff" />
        </Pressable>
      </View>

      {/* Geofences projected at real coordinates */}
      {geofences.map((g) => {
        const pos = projectCoord(g.latitude, g.longitude);
        return (
          <View
            key={g.id}
            style={[
              styles.zoneRing,
              {
                left: pos.left - 34,
                top: pos.top - 14,
                borderColor: g.is_active ? colors.primary : colors.textMuted,
                backgroundColor: g.is_active ? `${colors.primary}30` : `${colors.textMuted}20`,
              },
            ]}>
            <Text style={styles.zoneLabel} numberOfLines={1}>
              {g.name}
            </Text>
          </View>
        );
      })}

      {/* Live Vehicles projected at real GPS coordinates */}
      {vehicles
        .filter((v) => v.latitude != null && v.longitude != null)
        .map((v) => {
          const pos = projectCoord(v.latitude as number, v.longitude as number);
          const isSelected = selectedVehicleId === v.id;
          const pinColor = !v.is_online
            ? colors.textMuted
            : v.speed > 80
              ? colors.danger
              : colors.accent;

          return (
            <Pressable
              key={v.id}
              onPress={() => onSelectVehicle?.(v.id)}
              style={[
                styles.pinWrap,
                {
                  left: pos.left - 24,
                  top: pos.top - 14,
                },
              ]}>
              <View
                style={[
                  styles.pinDot,
                  {
                    backgroundColor: pinColor,
                    borderColor: isSelected ? '#ffffff' : 'rgba(255,255,255,0.75)',
                  },
                ]}>
                <Ionicons name="navigate" size={11} color="#0a1220" />
              </View>
              <View style={styles.pinTag}>
                <Text style={styles.pinTagText}>{v.plate_number}</Text>
              </View>
            </Pressable>
          );
        })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  tileGrid: {
    position: 'absolute',
    width: 256 * 3,
    height: 256 * 3,
  },
  tileRow: {
    flexDirection: 'row',
  },
  satBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  satBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  zoomControls: {
    position: 'absolute',
    top: 8,
    left: 8,
    gap: 4,
  },
  zoomBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(10, 18, 32, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoneRing: {
    position: 'absolute',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  zoneLabel: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  pinWrap: {
    position: 'absolute',
    alignItems: 'center',
    gap: 2,
  },
  pinDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinTag: {
    backgroundColor: 'rgba(17, 25, 42, 0.88)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
  },
  pinTagText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
});
