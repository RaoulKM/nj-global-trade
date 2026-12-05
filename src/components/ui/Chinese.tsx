import type { CSSProperties } from "react";
import { BRUSH_GLYPHS } from "@/content/brush-glyphs";
import { cn } from "@/lib/utils";

const glyphId = (c: string) => `bg-${c.codePointAt(0)!.toString(16)}`;

/**
 * Sprite unique (dans le layout) : chaque caractère est défini UNE fois
 * puis réutilisé partout via <use> → HTML léger, même avec 50 occurrences.
 */
export function BrushSprite() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        {Object.entries(BRUSH_GLYPHS).map(([c, g]) => (
          <path key={c} id={glyphId(c)} d={g.d} />
        ))}
      </defs>
    </svg>
  );
}

/**
 * Texte chinois au pinceau, rendu en SVG (aucune police téléchargée).
 * `label` = traduction lue par les lecteurs d'écran ; sans label, décoratif.
 */
export function BrushText({
  text,
  className,
  vertical = false,
  label,
  style,
}: {
  text: string;
  className?: string;
  vertical?: boolean;
  label?: string;
  style?: CSSProperties;
}) {
  const chars = [...text].filter((c) => BRUSH_GLYPHS[c]);
  const step = 1000;
  const w = vertical ? step : chars.length * step;
  const h = vertical ? chars.length * step : step;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={cn("fill-current", className)}
      style={style}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {chars.map((c, i) => (
        <use key={i} href={`#${glyphId(c)}`} transform={vertical ? `translate(0 ${i * step})` : `translate(${i * step} 0)`} />
      ))}
    </svg>
  );
}

/**
 * Sceau chinois (印章) vermillon : 环球贸易 = « commerce mondial ».
 * Style 白文 (caractères en réserve blanche sur fond rouge), bord irrégulier.
 */
export function Seal({ className, style }: { className?: string; style?: CSSProperties }) {
  // Lecture traditionnelle d'un sceau : colonnes de droite à gauche
  const grid: [string, number, number][] = [
    ["环", 1, 0],
    ["球", 1, 1],
    ["贸", 0, 0],
    ["易", 0, 1],
  ];
  return (
    <svg viewBox="0 0 240 240" className={className} style={style} aria-hidden>
      <defs>
        {/* Bord "tamponné" légèrement irrégulier */}
        <filter id="seal-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
        </filter>
      </defs>
      <g filter="url(#seal-rough)" data-brush-filter="">
        <rect x="8" y="8" width="224" height="224" rx="22" fill="#e2412e" />
        <rect x="20" y="20" width="200" height="200" rx="14" fill="none" stroke="#fff" strokeWidth="5" opacity="0.9" />
        {grid.map(([c, col, row]) => (
          <use key={c} href={`#${glyphId(c)}`} fill="#fff" transform={`translate(${30 + col * 92} ${28 + row * 92}) scale(0.088)`} />
        ))}
      </g>
    </svg>
  );
}
