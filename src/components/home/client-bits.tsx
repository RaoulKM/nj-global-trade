"use client";

import { m, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { EASE } from "@/components/motion";

/** Tracé SVG qui se dessine au rythme du scroll */
export function DrawPath({
  d,
  viewBox,
  className,
  strokeWidth = 6,
  dashed = false,
}: {
  d: string;
  viewBox: string;
  className?: string;
  strokeWidth?: number;
  dashed?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const pathLength = useTransform(scrollYProgress, [0.05, 0.75], [0, 1]);

  return (
    <div ref={ref} className={className} aria-hidden>
    <svg className="h-full w-full" viewBox={viewBox} preserveAspectRatio="none" fill="none">
      <m.path
        d={d}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? "16 14" : undefined}
        style={{ pathLength }}
      />
    </svg>
    </div>
  );
}

/** Tracé décoratif animé une fois à l'apparition (vagues, flèches) */
export function DrawOnView({
  d,
  viewBox,
  className,
  strokeWidth = 4,
  dashed = false,
  delay = 0,
  arrow = false,
}: {
  d: string;
  viewBox: string;
  className?: string;
  strokeWidth?: number;
  dashed?: boolean;
  delay?: number;
  arrow?: boolean;
}) {
  const id = `arrow-${d.length}-${viewBox.replace(/\s/g, "")}`;
  return (
    <svg className={className} viewBox={viewBox} fill="none" aria-hidden>
      {arrow && (
        <defs>
          <marker id={id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="currentColor" />
          </marker>
        </defs>
      )}
      <m.path
        d={d}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? "18 14" : undefined}
        markerEnd={arrow ? `url(#${id})` : undefined}
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.8, delay, ease: "easeInOut" }}
      />
    </svg>
  );
}

/** Élément qui tourne en entrant (le grand "?" de la maquette) */
export function SpinIn({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.span
      className={className}
      initial={{ opacity: 0, rotate: -40, scale: 0.6 }}
      whileInView={{ opacity: 1, rotate: -12, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.2, ease: EASE }}
      aria-hidden
    >
      {children}
    </m.span>
  );
}

/** Rotation continue (globe) */
export function Spin({ children, className, duration = 60 }: { children: ReactNode; className?: string; duration?: number }) {
  return (
    <m.div className={className} animate={{ rotate: 360 }} transition={{ duration, repeat: Infinity, ease: "linear" }}>
      {children}
    </m.div>
  );
}
