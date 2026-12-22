"use client";

import { m, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { Reveal, mark } from "@/components/motion";
import { BrushText } from "@/components/ui/Chinese";
import type { ProcessStepData } from "@/lib/data";
import { cn, tr } from "@/lib/utils";

const ROW = 176; // hauteur d'une étape (px)
const LEFT = 0.36; // position des cercles impairs (part de la largeur)
const RIGHT = 0.64; // position des cercles pairs

/** Zigzag adouci passant par chaque cercle (coordonnées en pixels réels → pinceau non déformé) */
function zigzagPath(width: number, count: number) {
  const pts = Array.from({ length: count }, (_, i) => ({ x: (i % 2 === 0 ? LEFT : RIGHT) * width, y: i * ROW + ROW / 2 }));
  let d = `M ${width * 0.5} 0 C ${width * 0.5} ${ROW * 0.25}, ${pts[0].x} ${pts[0].y - ROW * 0.3}, ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const my = (a.y + b.y) / 2;
    d += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
  }
  const last = pts[pts.length - 1];
  d += ` C ${last.x} ${last.y + ROW * 0.3}, ${width * 0.5} ${count * ROW - ROW * 0.25}, ${width * 0.5} ${count * ROW}`;
  return d;
}

export function ProcessSection({ steps }: { steps: ProcessStepData[] }) {
  const t = useTranslations("Process");
  const locale = useLocale();
  const trackRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<SVGGElement>(null);
  const [width, setWidth] = useState(0);
  const [reached, setReached] = useState(0); // nombre d'étapes déjà atteintes par le bateau
  const height = steps.length * ROW;

  // Largeur réelle du conteneur (le tracé est recalculé, jamais étiré)
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const d = useMemo(() => (width ? zigzagPath(width, steps.length) : ""), [width, steps.length]);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start 72%", "end 62%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 24, mass: 0.4 });

  // Le porte-conteneurs suit le trait de pinceau
  useMotionValueEvent(progress, "change", (v) => {
    const path = pathRef.current;
    const ship = shipRef.current;
    if (!path || !ship) return;
    const len = path.getTotalLength();
    const at = Math.max(0, Math.min(1, v)) * len;
    const p = path.getPointAtLength(at);
    const q = path.getPointAtLength(Math.min(len, at + 2));
    const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    // Vers la gauche, on retourne la coque pour que le bateau reste à l'endroit
    const flip = Math.abs(angle) > 90 ? " scale(1 -1)" : "";
    ship.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})${flip}`);
    const n = steps.filter((_, i) => i * ROW + ROW / 2 <= p.y + 12).length;
    setReached((r) => (r === n ? r : n));
  });

  return (
    <section id="process" className="relative overflow-hidden bg-cream py-24 sm:py-32" aria-labelledby="process-title">
      {/* 丝路 = "route de la soie" */}
      <BrushText text="丝路" vertical className="pointer-events-none absolute -right-2 top-40 h-72 text-ink/[0.045] lg:right-2 lg:h-[60%]" />

      <div className="container-site relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 id="process-title" className="display mt-6 text-[2.6rem] leading-[0.95] text-ink sm:text-6xl lg:text-7xl">
            {t.rich("title", { m: mark })}
          </h2>
          <p className="mt-6 text-lg text-ink-muted">{t("subtitle")}</p>
        </Reveal>

        {/* ---------- Desktop : zigzag au pinceau ---------- */}
        <div ref={trackRef} className="relative mt-16 hidden lg:block" style={{ height }}>
          {d && (
            <svg className="pointer-events-none absolute inset-0 overflow-visible" width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden>
              <defs>
                {/* Bords irréguliers d'un trait de pinceau */}
                <filter id="brush-edge" x="-5%" y="-5%" width="110%" height="110%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="3" result="t" />
                  <feDisplacementMap in="SourceGraphic" in2="t" scale="4" xChannelSelector="R" yChannelSelector="G" />
                </filter>
                <linearGradient id="brush-gold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fbe27a" />
                  <stop offset="0.5" stopColor="#f7ca0f" />
                  <stop offset="1" stopColor="#d9ad0c" />
                </linearGradient>
              </defs>
              {/* Route maritime : bande douce + pointillés */}
              <path d={d} stroke="#f0eddf" strokeWidth="30" strokeLinecap="round" />
              <path d={d} stroke="#0a0a0a" strokeOpacity="0.18" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 11" />
              {/* Trait or qui se peint au scroll */}
              <m.path
                ref={pathRef}
                d={d}
                stroke="url(#brush-gold)"
                strokeWidth="12"
                strokeLinecap="round"
                filter="url(#brush-edge)"
                data-brush-filter=""
                style={{ pathLength: progress }}
              />
              {/* Stries "pinceau sec" */}
              <m.path d={d} stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="18 7 4 9" style={{ pathLength: progress }} />
              {/* Porte-conteneurs (proue vers +x) */}
              <g ref={shipRef} transform={`translate(${width / 2} 0) rotate(90)`}>
                <g style={{ filter: "drop-shadow(0 4px 4px rgb(60 50 20 / 0.3))" }}>
                  {/* Sillage */}
                  <path d="M-30 8 Q-46 3 -62 7 M-30 14 Q-48 19 -64 14" stroke="#0a0a0a" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
                  {/* Conteneurs */}
                  <rect x="-20" y="-6" width="9" height="10" rx="1" fill="#e2412e" />
                  <rect x="-10" y="-6" width="9" height="10" rx="1" fill="#f7ca0f" />
                  <rect x="0" y="-6" width="9" height="10" rx="1" fill="#fbf8ef" stroke="#0a0a0a" strokeWidth="1" />
                  <rect x="10" y="-6" width="9" height="10" rx="1" fill="#e2412e" />
                  <rect x="-15" y="-14" width="9" height="8" rx="1" fill="#f7ca0f" />
                  <rect x="-5" y="-14" width="9" height="8" rx="1" fill="#e2412e" />
                  <rect x="5" y="-14" width="9" height="8" rx="1" fill="#f7ca0f" />
                  {/* Passerelle */}
                  <rect x="-29" y="-15" width="8" height="19" rx="1.5" fill="#fff" stroke="#0a0a0a" strokeWidth="1.5" />
                  <path d="M-27 -10 H-23" stroke="#0a0a0a" strokeWidth="1.5" />
                  {/* Coque */}
                  <path d="M-32 4 H24 Q33 4 31 9 L26 18 H-27 Q-32 18 -32 13 Z" fill="#0a0a0a" />
                  <path d="M-31 14 H28" stroke="#e2412e" strokeWidth="2.5" />
                </g>
              </g>
            </svg>
          )}

          <ol className="absolute inset-0" aria-label={t("subtitle")}>
            {steps.map((step, i) => {
              const left = i % 2 === 0;
              const x = (left ? LEFT : RIGHT) * 100;
              return (
                <li key={step.id} className="absolute inset-x-0" style={{ top: i * ROW, height: ROW }}>
                  {/* Cercle numéroté */}
                  <div className="absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%` }}>
                    <Reveal scale={0.3} direction="none">
                      <span
                        className={cn(
                          "relative flex size-[5.75rem] items-center justify-center rounded-full ring-[6px] ring-cream transition-all duration-500",
                          i < reached
                            ? "scale-100 bg-gradient-to-br from-brand-300 via-brand-500 to-brand-600 shadow-[0_15px_35px_-12px_rgb(192_157_11/0.9)]"
                            : "scale-90 bg-white shadow-[0_10px_25px_-15px_rgb(60_50_20/0.4)] outline-2 -outline-offset-8 outline-dashed outline-line",
                        )}
                      >
                        <span className={cn("stencil text-[2.6rem] leading-none transition-colors duration-500", i < reached ? "text-ink" : "text-ink/30")}>{String(step.number).padStart(2, "0")}</span>
                        {(i === 0 || i === steps.length - 1) && (
                          <span className="absolute -right-1 -top-1 size-5 rounded-full bg-cinnabar-500 ring-4 ring-cream" aria-hidden />
                        )}
                      </span>
                    </Reveal>
                  </div>

                  {/* Texte */}
                  <div
                    className={cn("absolute top-1/2 -translate-y-1/2", left ? "text-right" : "text-left")}
                    style={left ? { right: `${100 - x + 5}%`, width: `${x - 5}%` } : { left: `${x + 5}%`, width: `${95 - x}%` }}
                  >
                    <Reveal direction={left ? "right" : "left"} distance={40} delay={0.1}>
                      <p className="stencil text-sm text-cinnabar-700">
                        {t("step")} {String(step.number).padStart(2, "0")}
                      </p>
                      <h3 className="display mt-1 text-[clamp(1.6rem,2.4vw,2.25rem)] leading-none text-ink [overflow-wrap:anywhere]">{tr(step, "title", locale)}</h3>
                      <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{tr(step, "description", locale)}</p>
                    </Reveal>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* ---------- Mobile / tablette : trait de pinceau vertical ---------- */}
        <ol className="relative mx-auto mt-14 max-w-xl lg:hidden">
          <span
            className="absolute bottom-6 left-[27px] top-6 w-3 rounded-full bg-gradient-to-b from-brand-300 via-brand-500 to-cinnabar-500 opacity-80"
            style={{ filter: "url(#brush-edge-m)" }}
            data-brush-filter=""
            aria-hidden
          />
          <svg width="0" height="0" className="absolute" aria-hidden>
            <filter id="brush-edge-m">
              <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="5" result="t" />
              <feDisplacementMap in="SourceGraphic" in2="t" scale="4" />
            </filter>
          </svg>
          {steps.map((step) => (
            <li key={step.id} className="relative flex gap-6 pb-10 last:pb-0">
              <Reveal as="span" scale={0.3} direction="none" className="relative z-10 flex size-[3.75rem] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-300 via-brand-500 to-brand-600 ring-4 ring-cream">
                <span className="stencil text-2xl text-ink">{String(step.number).padStart(2, "0")}</span>
              </Reveal>
              <Reveal direction="left" distance={20} className="pt-1">
                <h3 className="display text-3xl leading-none text-ink">{tr(step, "title", locale)}</h3>
                <p className="mt-2 text-ink-muted">{tr(step, "description", locale)}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
