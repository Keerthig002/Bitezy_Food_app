import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

type P = [number, number];
interface Props { dest?: P | null; restaurant?: P | null; partner?: P | null; onEta?: (minutes: number, km: number) => void }

const icon = (emoji: string) => L.divIcon({ html: `<div style="font-size:28px;line-height:28px">${emoji}</div>`, className: '', iconSize: [28, 28], iconAnchor: [14, 14] });

/** Leaflet + OpenStreetMap tiles; route + ETA come from the public OSRM demo server (fine for development/demo use). */
export default function TrackingMap({ dest, restaurant, partner, onEta }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const partnerMarker = useRef<L.Marker | null>(null);
  const route = useRef<L.Polyline | null>(null);
  const lastRoute = useRef(0);

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current).setView((dest || partner || restaurant || [12.9716, 77.5946]) as P, 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors', maxZoom: 19 }).addTo(m);
    if (dest) L.marker(dest, { icon: icon('🏠') }).addTo(m).bindPopup('Delivery location');
    if (restaurant) L.marker(restaurant, { icon: icon('🍽️') }).addTo(m).bindPopup('Restaurant');
    map.current = m;
    return () => { m.remove(); map.current = null; partnerMarker.current = null; route.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m || !partner) return;
    if (!partnerMarker.current) partnerMarker.current = L.marker(partner, { icon: icon('🛵') }).addTo(m).bindPopup('Delivery partner');
    else partnerMarker.current.setLatLng(partner);
    const pts: P[] = [partner]; if (dest) pts.push(dest);
    m.fitBounds(L.latLngBounds(pts), { padding: [50, 50], maxZoom: 16 });

    if (dest && Date.now() - lastRoute.current > 8000) {
      lastRoute.current = Date.now();
      fetch(`https://router.project-osrm.org/route/v1/driving/${partner[1]},${partner[0]};${dest[1]},${dest[0]}?overview=full&geometries=geojson`)
        .then((r) => r.json())
        .then((d) => {
          const rt = d.routes?.[0];
          if (!rt || !map.current) return;
          const latlngs = rt.geometry.coordinates.map((c: number[]) => [c[1], c[0]] as P);
          if (route.current) route.current.setLatLngs(latlngs);
          else route.current = L.polyline(latlngs, { color: '#f95716', weight: 5, opacity: 0.85 }).addTo(map.current);
          onEta?.(Math.max(1, Math.round(rt.duration / 60)), Math.round(rt.distance / 100) / 10);
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partner?.[0], partner?.[1]]);

  return <div ref={el} className="z-0 h-80 w-full overflow-hidden rounded-2xl border border-ink-300" />;
}
