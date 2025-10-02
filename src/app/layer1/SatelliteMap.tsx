'use client';

import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

interface LoadingPoint {
  id: string;
  name: string;
  type: 'conveyor' | 'tippler' | 'crane';
  capacity: number;
  currentLoad: number;
  materials: string[];
  position: { lat: number; lng: number; overviewZoom?: number; detailZoom?: number };
  status: 'idle' | 'loading' | 'maintenance';
  efficiency: number;
  operationalCost: number;
  configuration: {
    maxWagons: number;
    loadingRate: number;
    compatibleWagonTypes: string[];
    operationalHours: string;
  };
  schedule: any[];
}

export interface SatelliteMapProps {
  loadingPoints: LoadingPoint[];
  selectedLoadingPoint: LoadingPoint | null;
  onLoadingPointSelect: (lp: LoadingPoint) => void;
  viewMode: 'overview' | 'detailed';
}

const defaultMarkerIcon = L.divIcon({
  className: '',
  html: '<div style="width:16px;height:16px;background:#ef4444;border:2px solid #ffffff;border-radius:9999px;box-shadow:0 0 8px rgba(239,68,68,0.6);"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const SatelliteMap = ({ loadingPoints, selectedLoadingPoint, onLoadingPointSelect, viewMode }: SatelliteMapProps) => {
  const center: [number, number] = viewMode === 'overview'
    ? [23.672778, 86.083333]
    : [selectedLoadingPoint!.position.lat, selectedLoadingPoint!.position.lng];

  const zoom = viewMode === 'overview' ? 16 : 20;

  return (
    <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }} zoomControl>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />

      {viewMode === 'overview' && loadingPoints.map((lp) => (
        <Marker
          key={lp.id}
          position={[lp.position.lat, lp.position.lng]}
          icon={defaultMarkerIcon}
          eventHandlers={{ click: () => onLoadingPointSelect(lp) }}
        >
          <Popup>
            <div>
              <strong>{lp.name}</strong>
              <br />
              Type: {lp.type}
              <br />
              Status: <span style={{ color: lp.status === 'loading' ? 'green' : lp.status === 'maintenance' ? 'red' : 'orange' }}>{lp.status}</span>
            </div>
          </Popup>
        </Marker>
      ))}

      {viewMode === 'detailed' && selectedLoadingPoint && (
        <Marker position={[selectedLoadingPoint.position.lat, selectedLoadingPoint.position.lng]} icon={defaultMarkerIcon}>
          <Popup>
            <strong>{selectedLoadingPoint.name}</strong>
            <br />
            Current Load: {selectedLoadingPoint.currentLoad}t
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
};

export default SatelliteMap;


