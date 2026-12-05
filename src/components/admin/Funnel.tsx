/**
 * Entonnoir de conversion (SVG, rendu serveur) : une forme continue qui se resserre
 * d'une étape à l'autre. Ni barres, ni camembert.
 */
type Stage = { label: string; value: number; color: string; href?: string };

const W = 640;
const H = 150;
const MIN = 10; // épaisseur minimale pour garder la forme lisible

export function Funnel({ stages }: { stages: Stage[] }) {
  const max = Math.max(1, stages[0]?.value ?? 1);
  const n = stages.length;
  const seg = W / n;
  const mid = H / 2;
  const half = (v: number) => Math.max(MIN, (v / max) * (H - 8)) / 2;

  // Une bande par étape : plateau sur la moitié gauche, puis courbe vers l'étape suivante
  const bands = stages.map((s, i) => {
    const x0 = i * seg;
    const x1 = x0 + seg * 0.55;
    const x2 = (i + 1) * seg;
    const h0 = half(s.value);
    const h1 = half(stages[i + 1]?.value ?? s.value);
    const cx = (x1 + x2) / 2;
    const d = [
      `M${x0},${mid - h0}`,
      `L${x1},${mid - h0}`,
      `C${cx},${mid - h0} ${cx},${mid - h1} ${x2},${mid - h1}`,
      `L${x2},${mid + h1}`,
      `C${cx},${mid + h1} ${cx},${mid + h0} ${x1},${mid + h0}`,
      `L${x0},${mid + h0}`,
      "Z",
    ].join(" ");
    return { d, color: s.color, i };
  });

  return (
    <div>
      <div className="grid text-center" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {stages.map((s, i) => {
          const prev = stages[i - 1]?.value;
          const rate = prev ? Math.round((s.value / prev) * 100) : null;
          const body = (
            <>
              <span className="block text-[26px] font-extrabold leading-none tracking-[-0.02em] text-ink tabular-nums sm:text-[30px]">{s.value}</span>
              <span className="mt-1 block text-[12px] font-semibold leading-tight text-ink/70 sm:text-[13px]">{s.label}</span>
              <span className="mt-1 block h-4 text-[11px] font-bold text-ink/65">{rate !== null ? `↳ ${rate} %` : ""}</span>
            </>
          );
          return s.href ? (
            <a key={s.label} href={s.href} className="rounded-xl px-1 py-1 hover:bg-[#faf6ec]">
              {body}
            </a>
          ) : (
            <div key={s.label} className="px-1 py-1">
              {body}
            </div>
          );
        })}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 h-auto w-full"
        role="img"
        aria-label={`Entonnoir : ${stages.map((s) => `${s.label} ${s.value}`).join(", ")}`}
      >
        <defs>
          {bands.map((b) => (
            <linearGradient key={b.i} id={`nj-funnel-${b.i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={b.color} />
              <stop offset="100%" stopColor={stages[b.i + 1]?.color ?? b.color} />
            </linearGradient>
          ))}
        </defs>
        {bands.map((b) => (
          <path key={b.i} d={b.d} fill={`url(#nj-funnel-${b.i})`} />
        ))}
        {/* séparations discrètes entre étapes */}
        {stages.slice(1).map((_, i) => (
          <line key={i} x1={(i + 1) * (W / n)} x2={(i + 1) * (W / n)} y1="0" y2={H} stroke="#fff" strokeWidth="2" strokeOpacity="0.9" />
        ))}
      </svg>
    </div>
  );
}
