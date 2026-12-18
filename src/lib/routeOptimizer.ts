export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const PRIORITY_WEIGHT: Record<string, number> = {
  urgent: 0.5,
  high: 0.75,
  normal: 1.0,
  low: 1.3,
};

export interface Stop {
  id: string;
  lat: number;
  lng: number;
  priority: string;
}

export function nearestNeighborTSP(origin: { lat: number; lng: number }, stops: Stop[]): string[] {
  if (stops.length === 0) return [];
  const remaining = stops.map(s => s.id);
  const byId = Object.fromEntries(stops.map(s => [s.id, s]));
  const ordered: string[] = [];
  let cur = { lat: origin.lat, lng: origin.lng };
  while (remaining.length > 0) {
    let bestId = remaining[0];
    let bestD = Infinity;
    for (const id of remaining) {
      const s = byId[id];
      const d = haversineKm(cur.lat, cur.lng, s.lat, s.lng) * (PRIORITY_WEIGHT[s.priority] ?? 1.0);
      if (d < bestD) { bestD = d; bestId = id; }
    }
    ordered.push(bestId);
    remaining.splice(remaining.indexOf(bestId), 1);
    cur = { lat: byId[bestId].lat, lng: byId[bestId].lng };
  }
  return ordered;
}

export function totalRouteDistance(
  origin: { lat: number; lng: number },
  orderedStops: { lat: number; lng: number }[],
): number {
  let d = 0;
  let cur = origin;
  for (const s of orderedStops) {
    d += haversineKm(cur.lat, cur.lng, s.lat, s.lng);
    cur = s;
  }
  return d;
}
