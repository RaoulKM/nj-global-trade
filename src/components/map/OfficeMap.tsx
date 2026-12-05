"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

export type RouteState =
  | { status: "idle" | "locating" | "denied" | "error" }
  | { status: "routing"; from: [number, number] }
  | { status: "done"; km: string; min: number };

// Fonds de carte et calcul d'itinéraire configurables (.env) — OpenStreetMap / OSRM par défaut
const TILES = process.env.NEXT_PUBLIC_MAP_TILES || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION =
  process.env.NEXT_PUBLIC_MAP_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const ROUTING = process.env.NEXT_PUBLIC_ROUTING_URL || "https://router.project-osrm.org";

const pin = (cls: string, size: number, anchorY: number) =>
  L.divIcon({ className: "", html: `<span class="${cls}"></span>`, iconSize: [size, size], iconAnchor: [size / 2, anchorY] });

type Props = {
  lat: number;
  lng: number;
  label: string;
  route: RouteState;
  onRoute: (r: RouteState) => void;
};

export default function OfficeMap({ lat, lng, label, route, onRoute }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!box.current) return;
    const m = L.map(box.current, { zoomControl: true, scrollWheelZoom: false }).setView([lat, lng], 16);
    m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(m);
    L.marker([lat, lng], { icon: pin("map-pin map-pin--office", 28, 34), title: label, keyboard: false }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    // La fenêtre vient de s'ouvrir : on recalcule la taille une fois affichée
    const id = window.setTimeout(() => m.invalidateSize(), 60);
    return () => {
      window.clearTimeout(id);
      m.remove();
      map.current = null;
    };
  }, [lat, lng, label]);

  // Itinéraire voiture (OSRM) depuis la position du visiteur
  useEffect(() => {
    if (route.status !== "routing" || !map.current) return;
    const [fromLat, fromLng] = route.from;
    const ctrl = new AbortController();
    fetch(`${ROUTING}/route/v1/driving/${fromLng},${fromLat};${lng},${lat}?overview=full&geometries=geojson`, {
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        const best = data?.routes?.[0];
        if (!best || !map.current || !layer.current) throw new Error("no route");
        const coords = (best.geometry.coordinates as [number, number][]).map(([x, y]) => [y, x] as [number, number]);
        layer.current.clearLayers();
        L.polyline(coords, { color: "#0a0a0a", weight: 9, opacity: 0.25 }).addTo(layer.current);
        const line = L.polyline(coords, { color: "#e2412e", weight: 5 }).addTo(layer.current);
        L.marker([fromLat, fromLng], { icon: pin("map-pin map-pin--me", 22, 11), keyboard: false }).addTo(layer.current);
        map.current.fitBounds(line.getBounds(), { padding: [40, 40] });
        onRoute({ status: "done", km: (best.distance / 1000).toFixed(1), min: Math.max(1, Math.round(best.duration / 60)) });
      })
      .catch((e) => {
        if (e?.name !== "AbortError") onRoute({ status: "error" });
      });
    return () => ctrl.abort();
  }, [route, lat, lng, onRoute]);

  return <div ref={box} className="h-full w-full" />;
}
