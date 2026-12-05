import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { buttonCls, inputCls, type Variant } from "./ui-classes";

export { buttonCls, inputCls };

/* ---------------------------------------------------------------
 * Kit d'interface du dashboard (composants serveur, sans état)
 * Couleurs de la marque : noir encre, or, vermillon pour l'urgence
 * ------------------------------------------------------------- */



export function PageHeader({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-ink/65 hover:text-ink">
            ← {back.label}
          </Link>
        )}
        <h1 className="display text-4xl leading-none text-ink sm:text-5xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[15px] text-ink/65">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ className, children, ...rest }: ComponentProps<"section">) {
  return (
    <section className={cn("rounded-2xl border border-ink/10 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]", className)} {...rest}>
      {children}
    </section>
  );
}

export function CardHeader({ title, action, description }: { title: string; action?: ReactNode; description?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-5 py-4">
      <div>
        <h2 className="text-[15px] font-bold text-ink">{title}</h2>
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

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand-100 text-2xl" aria-hidden>
        ⌁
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
