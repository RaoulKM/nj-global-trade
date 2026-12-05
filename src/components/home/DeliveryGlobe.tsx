"use client";

import { useEffect, useRef } from "react";
import { GLOBE_LAND, GLOBE_POINTS } from "@/content/globe-land";

export type GlobeZone = { id: string; label: string; lat: number; lng: number };

type Props = {
  hub: GlobeZone;
  zones: GlobeZone[];
  label: string;
  className?: string;
};

const DEG = Math.PI / 180;
const GOLD = "247 202 15";
const RED = "240 90 60";

type V3 = [number, number, number];

const toVec = (lat: number, lng: number): V3 => {
  const la = lat * DEG;
  const lo = lng * DEG;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
};

/** Points "terre" décodés une seule fois (sphère de Fibonacci) */
let landCache: Float32Array | null = null;
function landPoints() {
  if (landCache) return landCache;
  const bin = atob(GLOBE_LAND);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const out: number[] = [];
  for (let i = 0; i < GLOBE_POINTS; i++) {
    if (!((bin.charCodeAt(i >> 3) >> (i & 7)) & 1)) continue;
    const y = 1 - ((i + 0.5) / GLOBE_POINTS) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    // même convention que toVec : x = cos(lat)·sin(lon), z = cos(lat)·cos(lon)
    out.push(Math.sin(th) * r, y, Math.cos(th) * r);
  }
  landCache = new Float32Array(out);
  return landCache;
}

/** Arc en grand cercle, surélevé au milieu (plus haut pour les longues distances) */
function arcPoints(a: V3, b: V3, steps = 72): V3[] {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const angle = Math.acos(dot);
  const s = Math.sin(angle) || 1;
  const lift = 0.05 + 0.13 * (angle / Math.PI); // ≤ 0.18 : l'arc le plus long reste dans le cadre
  const pts: V3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const k1 = Math.sin((1 - t) * angle) / s;
    const k2 = Math.sin(t * angle) / s;
    const h = 1 + lift * Math.sin(Math.PI * t);
    pts.push([(a[0] * k1 + b[0] * k2) * h, (a[1] * k1 + b[1] * k2) * h, (a[2] * k1 + b[2] * k2) * h]);
  }
  return pts;
}

/**
 * Globe 3D en points (Canvas 2D, aucune librairie) :
 * arcs animés du hub (Guangzhou) vers chaque zone de livraison.
 * - rotation douce automatique + glisser pour tourner
 * - s'arrête hors écran / onglet caché ; image fixe si mouvement réduit ou connexion lente
 */
export function DeliveryGlobe({ hub, zones, label, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const root = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || root.classList.contains("lite");
    const land = landPoints();
    const fontFamily = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
    const hubV = toVec(hub.lat, hub.lng);
    const dest = zones.map((z) => ({ ...z, v: toVec(z.lat, z.lng), arc: arcPoints(hubV, toVec(z.lat, z.lng)) }));

    // Points proches d'une zone desservie → dorés
    const hot = [hubV, ...dest.map((d) => d.v)];
    const near = Math.cos(7 * DEG);
    const landHot = new Uint8Array(land.length / 3);
    for (let i = 0; i < landHot.length; i++) {
      const x = land[i * 3], y = land[i * 3 + 1], z = land[i * 3 + 2];
      landHot[i] = hot.some((h) => x * h[0] + y * h[1] + z * h[2] > near) ? 1 : 0;
    }

    // Cadrage : centre entre le hub et les destinations
    const avgLng = zones.length ? zones.reduce((s, z) => s + z.lng, 0) / zones.length : hub.lng;
    const avgLat = zones.length ? zones.reduce((s, z) => s + z.lat, 0) / zones.length : hub.lat;
    // légèrement décalé vers les destinations (souvent groupées) pour qu'elles ne soient pas au bord
    const baseLng = avgLng + (hub.lng - avgLng) * 0.42;
    const baseLat = Math.max(-30, Math.min(30, (hub.lat + avgLat) / 2));

    const t0 = performance.now();
    let w = 0, dpr = 1, frame = 0, visible = false;
    let lng = baseLng, lat = baseLat;
    let drag: { x: number; y: number; lng: number; lat: number } | null = null;
    let release = 0; // instant du lâcher (retour progressif à la rotation auto)

    const resize = () => {
      // clientWidth : taille réelle sans les transformations CSS (animation d'apparition)
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = canvas.clientWidth;
      // sur mobile, la barre d'adresse qui apparaît/disparaît ne doit pas redessiner le globe
      if (nextW === w && nextDpr === dpr) return;
      dpr = nextDpr;
      w = nextW;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(w * dpr);
    };

    const draw = (now: number) => {
      const time = (now - t0) / 1000;
      if (!drag) {
        const auto = baseLng + 14 * Math.sin(time * 0.12);
        const k = release ? Math.min(1, (now - release) / 2500) : 1;
        lng += (auto - lng) * (still ? 1 : 0.02 + 0.08 * k);
        lat += (baseLat - lat) * (still ? 1 : 0.03);
      }
      const R = (w / 2) * 0.82 * dpr; // marge pour les arcs (hauteur max 1.18 R)
      const cx = (w / 2) * dpr;
      const cy = (w / 2) * dpr;
      const cl = Math.cos(-lng * DEG), sl = Math.sin(-lng * DEG);
      const cp = Math.cos(lat * DEG), sp = Math.sin(lat * DEG);
      // rotation Y (longitude) puis X (inclinaison)
      const rot = (x: number, y: number, z: number): V3 => {
        const x1 = x * cl + z * sl;
        const z1 = -x * sl + z * cl;
        return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
      };

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Atmosphère
      const glow = ctx.createRadialGradient(cx, cy, R * 0.75, cx, cy, R * 1.28);
      glow.addColorStop(0, `rgb(${GOLD} / 0.10)`);
      glow.addColorStop(0.6, `rgb(${GOLD} / 0.05)`);
      glow.addColorStop(1, "rgb(0 0 0 / 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Sphère
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      body.addColorStop(0, "#1d1b14");
      body.addColorStop(1, "#0b0b0a");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgb(${GOLD} / 0.22)`;
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();

      // Continents (points), groupés par teinte pour limiter les changements de style
      const size = Math.max(1.2, R / 210);
      for (let pass = 0; pass < 2; pass++) {
        ctx.fillStyle = pass ? `rgb(${GOLD})` : "#fff";
        for (let i = 0; i < landHot.length; i++) {
          if (landHot[i] !== pass) continue;
          const p = rot(land[i * 3], land[i * 3 + 1], land[i * 3 + 2]);
          if (p[2] <= 0) continue;
          ctx.globalAlpha = pass ? 0.45 + p[2] * 0.55 : 0.12 + p[2] * 0.45;
          ctx.fillRect(cx + p[0] * R - size / 2, cy - p[1] * R - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;

      const project = (v: V3) => {
        const p = rot(v[0], v[1], v[2]);
        const show = p[2] > 0 || p[0] * p[0] + p[1] * p[1] > 1;
        return { x: cx + p[0] * R, y: cy - p[1] * R, show };
      };

      // Arcs + trajets animés
      ctx.lineCap = "round";
      dest.forEach((d, idx) => {
        const pts = d.arc.map(project);
        ctx.strokeStyle = `rgb(${GOLD} / 0.35)`;
        ctx.lineWidth = 1.2 * dpr;
        ctx.beginPath();
        let open = false;
        pts.forEach((p) => {
          if (!p.show) { open = false; return; }
          if (open) ctx.lineTo(p.x, p.y); else { ctx.moveTo(p.x, p.y); open = true; }
        });
        ctx.stroke();

        // Comète : part du hub, arrive à destination
        const cycle = 3.4;
        const head = still ? 1 : ((time + idx * 0.65) % cycle) / (cycle * 0.8);
        if (head <= 1) {
          const n = pts.length - 1;
          const hi = Math.floor(head * n);
          const lo = Math.max(0, hi - Math.round(n * 0.22));
          for (let i = lo; i < hi; i++) {
            const a = pts[i], b = pts[i + 1];
            if (!a.show || !b.show) continue;
            const k = (i - lo) / Math.max(1, hi - lo);
            ctx.strokeStyle = k > 0.7 ? `rgb(${GOLD} / ${0.4 + k * 0.6})` : `rgb(${RED} / ${0.15 + k * 0.8})`;
            ctx.lineWidth = (1.2 + k * 2) * dpr;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      });

      // Marqueurs (points + halo), puis étiquettes sans chevauchement
      const labels: { x: number; y: number; text: string; big: boolean; alpha: number }[] = [];
      const marker = (v: V3, color: string, text: string, big: boolean, phase: number) => {
        const p = rot(v[0], v[1], v[2]);
        if (p[2] <= 0.05) return;
        const x = cx + p[0] * R, y = cy - p[1] * R;
        const pulse = still ? 0.5 : (time * 0.7 + phase) % 1;
        ctx.strokeStyle = `rgb(${color} / ${0.6 * (1 - pulse)})`;
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath();
        ctx.arc(x, y, (big ? 6 : 4) * dpr + pulse * 12 * dpr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgb(${color})`;
        ctx.beginPath();
        ctx.arc(x, y, (big ? 4.5 : 3) * dpr, 0, Math.PI * 2);
        ctx.fill();
        labels.push({ x, y, text: text.toUpperCase(), big, alpha: Math.min(1, p[2] * 2.5) });
      };
      dest.forEach((d, i) => marker(d.v, RED, d.label, false, i * 0.23));
      marker(hubV, GOLD, hub.label, true, 0);

      const compact = w < 460;
      if (w >= 240) {
        const lh = 15 * dpr;
        const placed: { x: number; y: number; w: number }[] = [];
        labels
          .filter((l) => !compact || l.big)
          .sort((a, b) => a.y - b.y)
          .forEach((l) => {
            ctx.font = `${l.big ? 800 : 700} ${(l.big ? 12 : 10.5) * dpr}px ${fontFamily}`;
            const tw = ctx.measureText(l.text).width;
            let lx = l.x + (l.big ? 12 : 14) * dpr;
            // trop près du bord droit : étiquette à gauche du point
            if (lx + tw > canvas.width - 4 * dpr) lx = l.x - (l.big ? 12 : 14) * dpr - tw;
            let ly = l.y - (l.big ? 8 : 2) * dpr;
            // décale vers le bas tant qu'une étiquette déjà posée occupe la place
            for (const q of placed) {
              if (lx < q.x + q.w && lx + tw > q.x && Math.abs(ly - q.y) < lh) ly = q.y + lh;
            }
            placed.push({ x: lx, y: ly, w: tw });
            ctx.globalAlpha = l.alpha;
            if (!l.big && Math.abs(ly - l.y) > 4 * dpr) {
              ctx.strokeStyle = "rgb(255 255 255 / 0.35)";
              ctx.lineWidth = 1 * dpr;
              ctx.beginPath();
              ctx.moveTo(l.x + 3 * dpr, l.y);
              ctx.lineTo(lx - 2 * dpr, ly - 3.5 * dpr);
              ctx.stroke();
            }
            ctx.fillStyle = l.big ? `rgb(${GOLD})` : "rgb(255 255 255 / 0.92)";
            ctx.fillText(l.text, lx, ly);
          });
        ctx.globalAlpha = 1;
      }
    };

    const loop = (now: number) => {
      draw(now);
      if (visible && !still) frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };

    resize();
    draw(performance.now());
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else cancelAnimationFrame(frame);
    });
    io.observe(canvas);

    // Glisser pour faire tourner le globe
    let touch = false;
    const down = (e: PointerEvent) => {
      touch = e.pointerType !== "mouse";
      drag = { x: e.clientX, y: e.clientY, lng, lat };
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const k = 180 / Math.max(200, w);
      lng = drag.lng - (e.clientX - drag.x) * k;
      if (!touch) lat = Math.max(-60, Math.min(60, drag.lat + (e.clientY - drag.y) * k));
      if (still) draw(performance.now());
    };
    const up = () => {
      drag = null;
      release = performance.now();
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, [hub, zones]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={`block aspect-square w-full max-w-full cursor-grab touch-pan-y active:cursor-grabbing ${className ?? ""}`}
    />
  );
}
