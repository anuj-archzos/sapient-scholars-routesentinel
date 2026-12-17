'use client';

import { useEffect, useRef } from 'react';
import { Shipment, Vehicle } from '@/types';

interface Props {
  shipments: Shipment[];
  vehicles: Vehicle[];
  onSelectShipment: (s: Shipment) => void;
}

export default function LiveMap({ shipments, vehicles, onSelectShipment }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const markersRef = useRef<{ remove: () => void }[]>([]);

  useEffect(() => {
    async function init() {
      const maplibre = await import('maplibre-gl');
      await import('maplibre-gl/dist/maplibre-gl.css');
      if (!mapRef.current || mapInstanceRef.current) return;
      mapInstanceRef.current = new maplibre.Map({
        container: mapRef.current,
        style: {
          version: 8,
          sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap contributors' } },
          layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
        },
        center: [77.6245, 12.9352],
        zoom: 11,
      });
    }
    init();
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

    async function place() {
      const ml = await import('maplibre-gl');
      for (const s of shipments) {
        if (s.current_lat == null || s.current_lng == null) continue;
        const el = document.createElement('div');
        el.style.cssText = 'cursor:pointer;';
        el.innerHTML = `<img src="/assets/logistics/trucks/truck-map-marker.svg" width="32" height="32" style="filter:${
          s.status === 'delivered' ? 'hue-rotate(100deg)' : s.status === 'delayed' ? 'hue-rotate(300deg)' : ''
        }" title="${s.tracking_number}"/>`;
        el.addEventListener('click', () => onSelectShipment(s));
        const marker = new ml.Marker({ element: el }).setLngLat([s.current_lng, s.current_lat])
          .setPopup(new ml.Popup({ closeButton: false, offset: 16 }).setHTML(
            `<div style="font-family:sans-serif;font-size:12px;padding:4px;min-width:140px">
              <strong>${s.tracking_number}</strong><br/>${s.product}<br/>
              <span style="color:#666;font-size:11px">${s.status.replace(/_/g,' ')}</span>
            </div>`
          )).addTo(map as Parameters<typeof ml.Marker.prototype.addTo>[0]);
        markersRef.current.push(marker);

        const oEl = document.createElement('div');
        oEl.innerHTML = `<img src="/assets/logistics/delivery/pin-origin.svg" width="24" height="24"/>`;
        markersRef.current.push(new ml.Marker({ element: oEl }).setLngLat([s.origin_lng, s.origin_lat]).addTo(map as Parameters<typeof ml.Marker.prototype.addTo>[0]));

        const dEl = document.createElement('div');
        dEl.innerHTML = `<img src="/assets/logistics/delivery/pin-destination.svg" width="24" height="24"/>`;
        markersRef.current.push(new ml.Marker({ element: dEl }).setLngLat([s.destination_lng, s.destination_lat]).addTo(map as Parameters<typeof ml.Marker.prototype.addTo>[0]));
      }
    }
    place();
  }, [shipments, onSelectShipment]);

  return (
    <div>
      <div style={{ background: 'white', border: '1px solid var(--qp-beige-2)', borderRadius: 'var(--qp-radius) var(--qp-radius) 0 0', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 18, color: 'var(--qp-green-dark)', margin: 0 }}>Live Tracking Map</h2>
        <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--qp-charcoal-2)', alignItems: 'center' }}>
          <span><img src="/assets/logistics/trucks/truck-map-marker.svg" alt="" style={{ width: 16, display: 'inline', verticalAlign: 'middle' }} /> Vehicle</span>
          <span><img src="/assets/logistics/delivery/pin-origin.svg" alt="" style={{ width: 14, display: 'inline', verticalAlign: 'middle' }} /> Origin</span>
          <span><img src="/assets/logistics/delivery/pin-destination.svg" alt="" style={{ width: 14, display: 'inline', verticalAlign: 'middle' }} /> Destination</span>
        </div>
      </div>
      <div ref={mapRef} style={{ width: '100%', height: 520, border: '1px solid var(--qp-beige-2)', borderTop: 'none', borderRadius: '0 0 var(--qp-radius) var(--qp-radius)' }} />
      <p style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', textAlign: 'center', marginTop: 6 }}>
        Map © OpenStreetMap contributors | Vehicle positions are SIMULATED | Click a marker to open shipment details
      </p>
    </div>
  );
}
