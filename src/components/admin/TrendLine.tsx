/**
 * Courbe douce des demandes par semaine (SVG rendu côté serveur, sans librairie).
 * Pas de barres : une ligne et une aire légère, le point de la semaine en cours mis en avant.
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
  const lastCount = points[points.length - 1]?.count ?? 0;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full overflow-visible"
      role="img"
      aria-label={`Demandes par semaine sur ${points.length} semaines : ${points.map((p) => p.count).join(", ")}`}
    >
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
      <path d={area} fill="url(#nj-trend)" />
      <path d={line} fill="none" stroke="#e0b20a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {xy.map(([cx, cy], i) => (
        <g key={i}>
          <title>{`${points[i].label} : ${points[i].count} demande${points[i].count > 1 ? "s" : ""}`}</title>
          <circle cx={cx} cy={cy} r="12" fill="transparent" />
          {i < xy.length - 1 && <circle cx={cx} cy={cy} r="3.5" fill="#fff" stroke="#e0b20a" strokeWidth="2" />}
        </g>
      ))}
      {/* semaine en cours */}
      <circle cx={last[0]} cy={last[1]} r="11" fill="#f7ca0f" fillOpacity="0.25" />
      <circle cx={last[0]} cy={last[1]} r="6" fill="#f7ca0f" stroke="#fff" strokeWidth="2.5" />
      <g transform={`translate(${Math.min(last[0], W - 40)}, ${Math.max(last[1] - 22, 12)})`}>
        <rect x="-24" y="-13" width="48" height="22" rx="11" fill="#0a0a0a" />
        <text x="0" y="2.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">
          {lastCount}
        </text>
      </g>
    </svg>
  );
}
