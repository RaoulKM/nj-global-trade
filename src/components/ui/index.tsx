import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion";
import { BrushText } from "./Chinese";

/* ---------------- Logo ---------------- */
export function Logo({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/images/logo.webp"
      alt="NJ Global Trade Co. Ltd"
      width={520}
      height={243}
      priority={priority}
      className={cn("h-11 w-auto sm:h-12", className)}
    />
  );
}

/* ---------------- Boutons ---------------- */
type BtnVariant = "primary" | "outline" | "dark" | "ghost";
const btnStyles: Record<BtnVariant, string> = {
  primary:
    "btn-gold font-extrabold [&_svg]:transition-transform hover:[&_svg]:translate-x-1",
  outline: "border-2 border-ink text-ink hover:bg-ink hover:text-white",
  dark: "bg-ink text-white hover:bg-ink-soft",
  ghost: "text-brand-700 underline underline-offset-4 hover:text-ink",
};
const btnBase =
  "relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl px-6 py-3.5 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60";

/** Lien stylé bouton (navigation interne localisée) */
export function ButtonLink({
  variant = "primary",
  arrow = true,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: BtnVariant; arrow?: boolean }) {
  return (
    <Link className={cn(btnBase, btnStyles[variant], className)} {...props}>
      {children}
      {arrow && variant !== "ghost" && <ArrowRight className="size-4" aria-hidden />}
    </Link>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: BtnVariant }) {
  return (
    <button className={cn(btnBase, btnStyles[variant], className)} {...props}>
      {children}
    </button>
  );
}

/* ---------------- Titres de section ---------------- */
export function SectionHeading({
  title,
  subtitle,
  align = "center",
  tone = "light",
  bar = false,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "left";
  tone?: "light" | "dark"; // dark = sur fond noir
  bar?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={cn(align === "center" ? "mx-auto text-center" : "", "max-w-3xl", className)}>
      <h2 className="text-3xl font-bold sm:text-4xl lg:text-[2.6rem] lg:leading-tight">{title}</h2>
      {bar && (
        <span
          className={cn(
            "mt-5 block h-1.5 w-20 rounded-full",
            tone === "dark" ? "bg-white" : "bg-brand-500",
            align === "center" && "mx-auto",
          )}
        />
      )}
      {subtitle && (
        <p className={cn("mt-5 text-base sm:text-lg", tone === "dark" ? "text-white/85" : "text-ink-muted")}>
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}

/* ---------------- En-tête des pages internes ---------------- */
export function PageHero({
  title,
  subtitle,
  crumbs,
  eyebrow,
  children,
}: {
  title: ReactNode;
  subtitle?: string;
  crumbs?: { label: string; href?: string }[];
  /** Petit texte au-dessus du titre */
  eyebrow?: string;
  /** Boutons / infos sous le sous-titre */
  children?: ReactNode;
}) {
  return (
    <section className="tone-dark grain relative overflow-hidden bg-ink pb-16 pt-36 text-white sm:pb-24 sm:pt-44">
      {/* Décors : halos or/vermillon, couloir maritime, 门户 en filigrane */}
      <div className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(247_202_15/0.18),transparent)]" aria-hidden />
      <div className="pointer-events-none absolute -bottom-48 -left-32 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(226_65_46/0.12),transparent)]" aria-hidden />
      <svg className="pointer-events-none absolute inset-x-0 bottom-6 h-24 w-full opacity-30" viewBox="0 0 1440 100" preserveAspectRatio="none" fill="none" aria-hidden>
        <path d="M0 80C300 20 600 90 900 40S1300 10 1440 50" stroke="#f7ca0f" strokeWidth="1.5" className="route-dash" />
      </svg>
      <BrushText text="门户" className="pointer-events-none absolute -right-4 top-24 h-36 text-brand-500/[0.07] sm:h-56 lg:text-brand-500/[0.06]" />

      <div className="container-site relative z-10">
        {crumbs && (
          <div className="anim-rise">
            <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-white/75">
              {crumbs.map((c, i) => (
                <span key={i} className="flex items-center gap-2">
                  {i > 0 && <span className="text-brand-500">/</span>}
                  {c.href ? (
                    <Link href={c.href} className="inline-flex min-h-11 items-center transition hover:text-brand-400">
                      {c.label}
                    </Link>
                  ) : (
                    <span className="text-white" aria-current="page">{c.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </div>
        )}
        {eyebrow && (
          <p className="anim-rise eyebrow mb-6" style={{ ["--delay" as string]: "0.05s" }}>
            {eyebrow}
          </p>
        )}
        {/* Entrée en CSS pur : le titre de page est visible même sans JS */}
        <h1
          className="anim-rise display max-w-5xl text-[2.75rem] leading-[0.95] text-white [overflow-wrap:anywhere] sm:text-7xl lg:text-8xl"
          style={{ ["--delay" as string]: "0.1s" }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="anim-rise mt-7 max-w-2xl text-lg text-white/80" style={{ ["--delay" as string]: "0.25s" }}>
            {subtitle}
          </p>
        )}
        {children && (
          <div className="anim-rise mt-10" style={{ ["--delay" as string]: "0.4s" }}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- Badge de statut d'un pôle ---------------- */
export function StatusBadge({ status, label }: { status: "ACTIVE" | "DEVELOPING" | "FUTURE"; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        status === "ACTIVE" && "bg-emerald-100 text-emerald-800",
        status === "DEVELOPING" && "bg-brand-100 text-brand-800",
        status === "FUTURE" && "bg-neutral-200 text-neutral-700",
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          status === "ACTIVE" && "bg-emerald-500",
          status === "DEVELOPING" && "bg-brand-500",
          status === "FUTURE" && "bg-neutral-500",
        )}
      />
      {label}
    </span>
  );
}

/* ---------------- Rendu Markdown simple (contenu des services) ---------------- */
// Gère : ## titres, - listes, paragraphes. Suffisant pour le contenu édité dans le dashboard.
export function SimpleMarkdown({ content, className }: { content: string; className?: string }) {
  const blocks = content.trim().split(/\n{2,}/);
  return (
    <div className={cn("space-y-5", className)}>
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) {
          return (
            <h2 key={i} className="pt-4 text-2xl font-bold text-ink sm:text-3xl">
              {block.slice(3)}
            </h2>
          );
        }
        const lines = block.split("\n");
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="grid gap-3 sm:grid-cols-2">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3 rounded-xl bg-cream p-4 text-ink">
                  <span className="mt-1.5 size-2.5 shrink-0 rotate-45 rounded-[3px] bg-brand-500" />
                  <span>{l.slice(2)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-lg leading-relaxed">
            {block}
          </p>
        );
      })}
    </div>
  );
}
