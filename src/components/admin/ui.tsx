import Link from "next/link";
import { Inbox, type LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { countryName } from "@/lib/countries";
import { cn } from "@/lib/utils";
import { buttonCls, inputCls, type Variant } from "./ui-classes";

export { buttonCls, inputCls };

/* ---------------------------------------------------------------
 * Kit d'interface du dashboard (composants serveur, sans état)
 * Couleurs de la marque : noir encre, or, vermillon pour l'urgence
 * ------------------------------------------------------------- */



export function PageHeader({ title, description, actions, back, eyebrow, avatar }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string }; eyebrow?: string; avatar?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-3 inline-flex min-h-8 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-semibold text-ink/70 ring-1 ring-ink/[0.08] hover:text-ink">
            ← {back.label}
          </Link>
        )}
        {eyebrow && <p className="mb-1 text-sm font-semibold text-brand-700">{eyebrow}</p>}
        <div className="flex items-center gap-4">
          {avatar}
          <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[34px]">{title}</h1>
        </div>
        {description && <div className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink/65">{description}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ className, children, ...rest }: ComponentProps<"section">) {
  return (
    <section className={cn("rounded-[22px] border border-[#ebe5d8] bg-white shadow-[0_1px_2px_rgb(60_40_0/0.04),0_8px_24px_-12px_rgb(60_40_0/0.08)]", className)} {...rest}>
      {children}
    </section>
  );
}

export function CardHeader({ title, action, description }: { title: string; action?: ReactNode; description?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-5">
      <div>
        <h2 className="text-[17px] font-extrabold tracking-[-0.01em] text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-ink/65">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function ButtonLink({ href, variant = "primary", size = "md", className, children }: { href: string; variant?: Variant; size?: "md" | "sm"; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={cn(buttonCls(variant, size), className)}>
      {children}
    </Link>
  );
}

const tones = {
  neutral: "bg-ink/[0.06] text-ink/75",
  gold: "bg-brand-100 text-brand-800",
  red: "bg-cinnabar-50 text-cinnabar-700",
  green: "bg-emerald-50 text-emerald-700",
  blue: "bg-sky-50 text-sky-700",
  dark: "bg-ink text-white",
} as const;
export type Tone = keyof typeof tones;

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold", tones[tone], className)}>
      {children}
    </span>
  );
}

export function EmptyState({ title, text, action, icon: Icon = Inbox }: { title: string; text?: string; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 flex size-16 items-center justify-center rounded-full bg-brand-100 text-brand-800 ring-8 ring-brand-50" aria-hidden>
        <Icon className="size-7" strokeWidth={1.75} />
      </span>
      <p className="font-bold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-ink/65">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Field({ label, htmlFor, hint, error, required, children, className }: { label: string; htmlFor: string; hint?: string; error?: string; required?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-bold text-ink">
        {label}
        {required && <span className="ml-0.5 text-cinnabar-700" aria-hidden>*</span>}
      </label>
      {children}
      {hint && !error && <p id={`${htmlFor}-hint`} className="mt-1.5 text-[13px] text-ink/65">{hint}</p>}
      {error && <p id={`${htmlFor}-error`} className="mt-1.5 text-[13px] font-semibold text-cinnabar-700">{error}</p>}
    </div>
  );
}

export const dateFr = (d: Date | string, withTime = true) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Africa/Douala",
  }).format(new Date(d));

export function relativeFr(d: Date | string) {
  const diff = (Date.now() - new Date(d).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
  if (diff < 60) return "à l'instant";
  if (diff < 3600) return rtf.format(-Math.round(diff / 60), "minute");
  if (diff < 86400) return rtf.format(-Math.round(diff / 3600), "hour");
  if (diff < 86400 * 7) return rtf.format(-Math.round(diff / 86400), "day");
  return dateFr(d, false);
}

/* ---------------------------------------------------------------
 * Touches humaines : avatars, pays, attente
 * ------------------------------------------------------------- */

// Couleurs chaudes (fond clair + texte foncé, contraste > 6:1)
const AVATAR_COLORS = [
  ["#fde7c7", "#7a4a06"],
  ["#fbd9cf", "#8a2a17"],
  ["#d3efe5", "#0b5e48"],
  ["#e7defa", "#55347f"],
  ["#dbe8fb", "#1f4d8a"],
  ["#eeecc8", "#55520f"],
  ["#f9dcec", "#86205a"],
] as const;

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** Pastille avec les initiales, couleur stable pour une même personne */
export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [bg, fg] = AVATAR_COLORS[h % AVATAR_COLORS.length];
  const sz = { sm: "size-7 text-[11px]", md: "size-10 text-sm", lg: "size-12 text-base", xl: "size-16 text-xl" }[size];
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 select-none items-center justify-center rounded-full font-extrabold ring-2 ring-white", sz, className)} style={{ background: bg, color: fg }}>
      {initials(name)}
    </span>
  );
}

/** Le pays peut être enregistré en code (CM) ou en toutes lettres (Cameroun) */
export function countryLabel(c?: string | null) {
  if (!c) return "";
  return /^[A-Z]{2}$/.test(c) ? countryName(c, "fr") : c;
}

/** « depuis 3 jours », « depuis 2 heures » */
export function waitingFr(d: Date | string) {
  const min = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 60000));
  if (min < 60) return `depuis ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `depuis ${h} h`;
  const days = Math.round(h / 24);
  if (days < 14) return `depuis ${days} jour${days > 1 ? "s" : ""}`;
  const w = Math.round(days / 7);
  return `depuis ${w} semaines`;
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;
