'use client';

import 'leaflet/dist/leaflet.css';
import { useRouter } from 'next/navigation';
import { Circle, MapContainer, TileLayer, Tooltip } from 'react-leaflet';
import type { MapPoint } from './ListingMap';

export const HUMPHREYS_CENTER: [number, number] = [36.963, 127.031];

export default function ListingMapInner({ points, zoom = 13 }: { points: MapPoint[]; zoom?: number }) {
  const router = useRouter();
  const center: [number, number] = points.length === 1 ? [points[0].lat, points[0].lng] : HUMPHREYS_CENTER;
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((p) => (
        <Circle
          key={p.number}
          center={[p.lat, p.lng]}
          radius={300}
          pathOptions={{ color: '#00754a', fillColor: '#00754a', fillOpacity: 0.25, weight: 2 }}
          eventHandlers={{ click: () => router.push(p.href) }}
        >
          <Tooltip>{p.label}</Tooltip>
        </Circle>
      ))}
    </MapContainer>
  );
}
