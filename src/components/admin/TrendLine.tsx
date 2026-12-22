"use client";

import { useState } from "react";

/**
 * Courbe douce des demandes par semaine (SVG, sans librairie).
 * Se dessine à l'affichage ; survol / flèches du clavier → repère + bulle de la semaine.
 */
const W = 640;
const H = 170;
const PAD = { top: 30, right: 22, bottom: 14, left: 22 };

type Point = { label: string; count: number };

function smoothPath(pts: [number, number][], floor: number) {
  const cl = (v: number) => Math.min(v, floor); // la courbe ne passe jamais sous zéro
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const t = 0.18; // tension douce
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) * t, cl(p1[1] + (p2[1] - p0[1]) * t)];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) * t, cl(p2[1] - (p3[1] - p1[1]) * t)];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

export function TrendLine({ points }: { points: Point[] }) {
  const max = Math.max(1, ...points.map((p) => p.count));
  const step = (W - PAD.left - PAD.right) / Math.max(1, points.length - 1);
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
  const xy: [number, number][] = points.map((p, i) => [PAD.left + i * step, y(p.count)]);
  const base = H - PAD.bottom;
  const line = smoothPath(xy, base);
  const area = `${line} L${xy[xy.length - 1][0]},${base} L${xy[0][0]},${base} Z`;
  const last = xy[xy.length - 1];
  const [active, setActive] = useState<number | null>(null);
  const shown = active ?? xy.length - 1; // sans survol : la semaine en cours
  const [sx, sy] = xy[shown];
  const sp = points[shown];

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setActive(Math.max(0, Math.min(xy.length - 1, Math.round((x - PAD.left) / step))));
  };
  const onKey = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setActive((a) => Math.max(0, Math.min(xy.length - 1, (a ?? xy.length - 1) + (e.key === "ArrowLeft" ? -1 : 1))));
  };
  const tipX = Math.max(70, Math.min(W - 70, sx));
  const tipY = Math.max(sy - 30, 4);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full touch-none overflow-visible outline-none focus-visible:rounded-xl focus-visible:ring-2 focus-visible:ring-brand-500"
      onPointerMove={pick}
      onPointerDown={pick}
      onPointerLeave={() => setActive(null)}
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
      tabIndex={0}
      role="img"
      aria-label={`Demandes par semaine sur ${points.length} semaines : ${points.map((p) => p.count).join(", ")}`}
    >
      <style>{`
        .nj-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: nj-draw 1.4s cubic-bezier(0.16,1,0.3,1) forwards; }
        .nj-fade { animation: nj-fade 0.8s ease 0.5s both; }
        @keyframes nj-draw { to { stroke-dashoffset: 0; } }
        @keyframes nj-fade { from { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .nj-draw, .nj-fade { animation: none; stroke-dashoffset: 0; } }
      `}</style>
      <defs>
        <linearGradient id="nj-trend" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7ca0f" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#f7ca0f" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* repères discrets */}
      {[0.5, 1].map((f) => (
        <line key={f} x1={PAD.left} x2={W - PAD.right} y1={y(max * f)} y2={y(max * f)} stroke="#efe9dc" strokeDasharray="4 6" />
      ))}
      <line x1={PAD.left} x2={W - PAD.right} y1={base} y2={base} stroke="#e6dfcf" />
      <path d={area} fill="url(#nj-trend)" className="nj-fade" />
      <path d={line} pathLength={1} className="nj-draw" fill="none" stroke="#e0b20a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {/* repère vertical de la semaine survolée */}
      {active !== null && <line x1={sx} x2={sx} y1={PAD.top - 6} y2={base} stroke="#0a0a0a" strokeOpacity="0.15" strokeDasharray="3 4" />}
      {xy.map(([cx, cy], i) => (
        <g key={i} className="nj-fade">
          {i < xy.length - 1 && (
            <circle cx={cx} cy={cy} r={i === active ? 5.5 : 3.5} fill={i === active ? "#f7ca0f" : "#fff"} stroke="#e0b20a" strokeWidth="2" style={{ transition: "r 0.2s ease, fill 0.2s ease" }} />
          )}
        </g>
      ))}
      {/* semaine en cours */}
      <circle cx={last[0]} cy={last[1]} r="11" fill="#f7ca0f" fillOpacity="0.25" />
      <circle cx={last[0]} cy={last[1]} r="6" fill="#f7ca0f" stroke="#fff" strokeWidth="2.5" />
      {/* bulle : semaine survolée, sinon semaine en cours */}
      <g transform={`translate(${tipX}, ${tipY})`} style={{ transition: "transform 0.25s cubic-bezier(0.16,1,0.3,1)" }} className="nj-fade">
        <rect x="-66" y="-30" width="132" height="40" rx="12" fill="#0a0a0a" />
        <text x="0" y="-14" textAnchor="middle" fontSize="11" fill="#fff" fillOpacity="0.7">
          {active === null ? "Cette semaine" : sp.label}
        </text>
        <text x="0" y="3" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">
          {sp.count} demande{sp.count > 1 ? "s" : ""}
        </text>
      </g>
    </svg>
  );
}
