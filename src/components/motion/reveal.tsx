/**
 * Apparitions au scroll — composants SANS "use client".
 * Ils produisent du HTML simple (data-reveal) animé en CSS (globals.css).
 * → Le contenu reste visible même si le JavaScript est lent ou désactivé.
 */
import type { CSSProperties, ReactNode } from "react";

type Direction = "up" | "down" | "left" | "right" | "none";

function fromTransform(direction: Direction, distance: number, scale?: number, rotate?: number) {
  const parts: string[] = [];
  const d = `${distance}px`;
  if (direction === "up") parts.push(`translate3d(0, ${d}, 0)`);
  if (direction === "down") parts.push(`translate3d(0, -${d}, 0)`);
  if (direction === "left") parts.push(`translate3d(${d}, 0, 0)`); // arrive depuis la droite
  if (direction === "right") parts.push(`translate3d(-${d}, 0, 0)`); // arrive depuis la gauche
  if (scale) parts.push(`scale(${scale})`);
  if (rotate) parts.push(`rotate(${rotate}deg)`);
  return parts.join(" ") || "none";
}

export function Reveal({
  children,
  className,
  delay = 0,
  direction = "up",
  distance = 36,
  scale,
  rotate,
  as: Tag = "div",
  style,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: Direction;
  distance?: number;
  scale?: number;
  rotate?: number;
  as?: "div" | "li" | "section" | "span" | "p";
  style?: CSSProperties;
  /** conservé pour compatibilité, sans effet */
  duration?: number;
}) {
  return (
    <Tag
      data-reveal=""
      className={className}
      suppressHydrationWarning
      style={{
        ...style,
        ["--from" as string]: fromTransform(direction, distance, scale, rotate),
        ...(delay ? { ["--delay" as string]: `${delay}s` } : {}),
      }}
    >
      {children}
    </Tag>
  );
}

/** Groupe dont les enfants <StaggerItem> apparaissent l'un après l'autre */
export function Stagger({ children, className, as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  return (
    <Tag data-stagger="" className={className}>
      {children}
    </Tag>
  );
}

export function StaggerItem({
  children,
  className,
  direction = "up",
  distance = 28,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  direction?: Direction;
  distance?: number;
  as?: "div" | "li";
}) {
  return (
    <Reveal className={className} direction={direction} distance={distance} as={as}>
      {children}
    </Reveal>
  );
}

/** Flottement continu en CSS */
export function Float({
  children,
  className,
  amplitude = 12,
  duration = 6,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  amplitude?: number;
  duration?: number;
  delay?: number;
}) {
  return (
    <div
      className={`animate-float ${className ?? ""}`}
      style={{
        ["--float-amp" as string]: `${amplitude}px`,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

/** Mot surligné en jaune (titres) — à utiliser avec t.rich(..., { m: mark }) */
export function Mark({ children }: { children: ReactNode }) {
  return <span className="mark">{children}</span>;
}
export const mark = (chunks: ReactNode) => <Mark>{chunks}</Mark>;
