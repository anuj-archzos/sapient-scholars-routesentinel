'use client';

import { useEffect, useRef } from 'react';
import { Shipment, Vehicle } from '@/types';

interface Props {
  shipments: Shipment[];
  vehicles: Vehicle[];
  onSelectShipment: (s: Shipment) => void;
}

export default function LiveMap({ shipments, vehicles: _vehicles, onSelectShipment }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const markersRef = useRef<Array<{ remove: () => void }>>([]);

  useEffect(() => {
    let instance: unknown;

    async function initMap() {
      const maplibre = await import('maplibre-gl');
      await import('maplibre-gl/dist/maplibre-gl.css');

      if (!mapRef.current || mapInstanceRef.current) return;

      instance = new maplibre.Map({
        container: mapRef.current,
        style: {
          version: 8,
          sources: {
            'osm-tiles': {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors',
            },
          },
          layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm-tiles' }],
        },
        center: [77.6245, 12.9352],
        zoom: 11,
      });

      mapInstanceRef.current = instance;
    }

    initMap();
    return () => {
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { remove: () => void }).remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const addMarkers = async () => {
      const maplibre = await import('maplibre-gl');

      for (const s of shipments) {
        if (s.current_lat == null || s.current_lng == null) continue;

        const el = document.createElement('div');
        el.className = 'cursor-pointer';
        el.style.cssText = `
          width: 12px; height: 12px; border-radius: 50%;
          background: ${s.status === 'delivered' ? '#22c55e' : s.status === 'delayed' ? '#ef4444' : '#f59e0b'};
          border: 2px solid white; box-shadow: 0 0 6px rgba(0,0,0,0.5);
        `;
        el.addEventListener('click', () => onSelectShipment(s));
        el.title = `${s.tracking_number}: ${s.product}`;

        const marker = new maplibre.Marker({ element: el })
          .setLngLat([s.current_lng, s.current_lat])
          .setPopup(new maplibre.Popup({ closeButton: false, offset: 10 }).setHTML(
            `<div style="font-family:sans-serif;font-size:12px;padding:4px">
              <strong>${s.tracking_number}</strong><br/>${s.product}<br/>
              <span style="color:#888">${s.status.replace(/_/g,' ')}</span>
            </div>`
          ))
          .addTo(map as Parameters<typeof maplibre.Marker.prototype.addTo>[0]);

        markersRef.current.push(marker);

        const originEl = document.createElement('div');
        originEl.style.cssText = 'width:8px;height:8px;border-radius:50%;background:#3b82f6;border:1px solid white;';
        const originMarker = new maplibre.Marker({ element: originEl })
          .setLngLat([s.origin_lng, s.origin_lat])
          .addTo(map as Parameters<typeof maplibre.Marker.prototype.addTo>[0]);
        markersRef.current.push(originMarker);

        const destEl = document.createElement('div');
        destEl.style.cssText = 'width:8px;height:8px;border-radius:50%;background:#a855f7;border:1px solid white;';
        const destMarker = new maplibre.Marker({ element: destEl })
          .setLngLat([s.destination_lng, s.destination_lat])
          .addTo(map as Parameters<typeof maplibre.Marker.prototype.addTo>[0]);
        markersRef.current.push(destMarker);
      }
    };

    addMarkers();
  }, [shipments, onSelectShipment]);

  return (
    <div className="relative">
      <div className="mb-3 flex gap-4 text-xs text-gray-400">
        <span><span className="inline-block w-2 h-2 rounded-full bg-yellow-500 mr-1"></span>In Transit (SIMULATED)</span>
        <span><span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-1"></span>Delivered</span>
        <span><span className="inline-block w-2 h-2 rounded-full bg-red-500 mr-1"></span>Delayed</span>
        <span><span className="inline-block w-2 h-2 rounded-full bg-blue-500 mr-1"></span>Origin</span>
        <span><span className="inline-block w-2 h-2 rounded-full bg-purple-500 mr-1"></span>Destination</span>
      </div>
      <div ref={mapRef} className="rounded-lg overflow-hidden border border-gray-800" style={{ height: '500px', width: '100%' }} />
      <div className="mt-2 text-xs text-gray-500 text-center">
        Map data © OpenStreetMap contributors | Vehicle positions are SIMULATED
      </div>
    </div>
  );
}
