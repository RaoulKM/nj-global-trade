"use client";

import { m, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { Reveal, mark } from "@/components/motion";
import { BrushText } from "@/components/ui/Chinese";
import type { ProcessStepData } from "@/lib/data";
import { cn, tr } from "@/lib/utils";

const ROW = 176; // hauteur d'une étape (px)
const LEFT = 0.4; // position des cercles impairs (part de la largeur)
const RIGHT = 0.6; // position des cercles pairs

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
    ship.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})`);
  });

  return (
    <section id="process" className="relative overflow-hidden bg-cream py-24 sm:py-32" aria-labelledby="process-title">
      {/* 丝路 = "route de la soie" */}
      <BrushText text="丝路" vertical className="pointer-events-none absolute right-2 top-40 hidden h-[60%] text-ink/[0.045] lg:block" />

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
                  <feDisplacementMap in="SourceGraphic" in2="t" scale="9" xChannelSelector="R" yChannelSelector="G" />
                </filter>
                <linearGradient id="brush-gold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fbe27a" />
                  <stop offset="0.5" stopColor="#f7ca0f" />
                  <stop offset="1" stopColor="#d9ad0c" />
                </linearGradient>
              </defs>
              {/* Trait de fond crème (comme la maquette) */}
              <path d={d} stroke="#f3ecd2" strokeWidth="34" strokeLinecap="round" filter="url(#brush-edge)" data-brush-filter="" />
              {/* Trait or qui se peint au scroll */}
              <m.path
                ref={pathRef}
                d={d}
                stroke="url(#brush-gold)"
                strokeWidth="16"
                strokeLinecap="round"
                filter="url(#brush-edge)"
                data-brush-filter=""
                style={{ pathLength: progress }}
              />
              {/* Stries "pinceau sec" */}
              <m.path d={d} stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="18 7 4 9" style={{ pathLength: progress }} />
              {/* Porte-conteneurs */}
              <g ref={shipRef} transform={`translate(${width / 2} 0)`}>
                <g transform="translate(-26 -14)">
                  <path d="M2 18 L50 18 L44 28 L8 28 Z" fill="#0a0a0a" />
                  <rect x="10" y="10" width="8" height="8" fill="#e2412e" />
                  <rect x="19" y="10" width="8" height="8" fill="#f7ca0f" />
                  <rect x="28" y="10" width="8" height="8" fill="#0a0a0a" />
                  <rect x="15" y="3" width="8" height="7" fill="#f7ca0f" />
                  <rect x="24" y="3" width="8" height="7" fill="#e2412e" />
                  <rect x="38" y="6" width="6" height="12" fill="#0a0a0a" />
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
                      <span className="relative flex size-[5.75rem] items-center justify-center rounded-full bg-gradient-to-br from-brand-300 via-brand-500 to-brand-600 shadow-[0_15px_35px_-12px_rgb(192_157_11/0.9)] ring-[6px] ring-cream">
                        <span className="stencil text-[2.6rem] leading-none text-ink">{String(step.number).padStart(2, "0")}</span>
                        {(i === 0 || i === steps.length - 1) && (
                          <span className="absolute -right-1 -top-1 size-5 rounded-full bg-cinnabar-500 ring-4 ring-cream" aria-hidden />
                        )}
                      </span>
                    </Reveal>
                  </div>

                  {/* Texte */}
                  <div
                    className={cn("absolute top-1/2 -translate-y-1/2", left ? "text-right" : "text-left")}
                    style={left ? { right: `${100 - x + 6}%`, width: "30%" } : { left: `${x + 6}%`, width: "30%" }}
                  >
                    <Reveal direction={left ? "right" : "left"} distance={40} delay={0.1}>
                      <p className="stencil text-sm text-cinnabar-700">
                        {t("step")} {String(step.number).padStart(2, "0")}
                      </p>
                      <h3 className="display mt-1 text-[2.1rem] leading-none text-ink">{tr(step, "title", locale)}</h3>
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
