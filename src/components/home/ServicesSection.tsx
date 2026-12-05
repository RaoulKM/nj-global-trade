import Image from "next/image";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal, mark } from "@/components/motion";
import { StatusBadge } from "@/components/ui";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { getServices, type ServiceData } from "@/lib/data";
import { cn, tr } from "@/lib/utils";

type Labels = { more: string; featured: string; status: Record<string, string> };

const hrefOf = (s: ServiceData) => (s.hasPage ? `/services/${s.slug}` : `/devis?service=${s.slug}`);

/** Les points de la page détail ("- ...") servent d'arguments sur la carte mise en avant */
function bulletsOf(content: string, max = 4) {
  return content
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .slice(0, max)
    .map((l) => l.slice(2));
}

/* ---------- Carte du pôle principal (le seul réellement actif) ---------- */
function FeaturedCard({ s, locale, labels }: { s: ServiceData; locale: string; labels: Labels }) {
  const bullets = bulletsOf(tr(s, "content", locale));
  return (
    <Link
      href={hrefOf(s)}
      className="tone-dark group relative flex h-full min-h-[30rem] flex-col justify-end overflow-hidden rounded-[2rem] bg-ink-800 p-7 text-white shadow-glow ring-1 ring-brand-500/40 sm:p-10"
    >
      {s.image && (
        <Image
          src={s.image}
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 66vw"
          quality={70}
          className="object-cover opacity-50 transition duration-700 group-hover:scale-105 group-hover:opacity-40"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/10" aria-hidden />

      <div className="relative">
        <div className="flex items-center gap-4">
          <span className="flex size-14 rotate-45 items-center justify-center rounded-2xl bg-brand-500 transition duration-500 group-hover:rotate-[135deg]">
            <ServiceIcon name={s.icon} className="size-7 -rotate-45 text-ink transition duration-500 group-hover:-rotate-[135deg]" />
          </span>
          <span className="rounded-full border border-brand-500/60 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-500">
            {labels.featured}
          </span>
        </div>
        <h3 className="display mt-7 text-6xl text-white sm:text-7xl">{tr(s, "title", locale)}</h3>
        <p className="mt-3 max-w-lg text-lg text-white/85">{tr(s, "short", locale)}</p>
        {bullets.length > 0 && (
          <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-sm text-white/85">
                <Check className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
                {b}
              </li>
            ))}
          </ul>
        )}
        <span className="btn-gold mt-8 inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold">
          {labels.more}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

/* ---------- Carte d'un pôle secondaire ---------- */
export function ServiceCard({ s, locale, labels, index }: { s: ServiceData; locale: string; labels: Labels; index: number }) {
  const dim = s.status === "FUTURE";
  return (
    <Link
      href={hrefOf(s)}
      className={cn(
        "corrugated group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-7 ring-1 transition duration-500 hover:-translate-y-1",
        dim ? "bg-white/[0.02] ring-white/10 hover:ring-white/30" : "bg-white/[0.05] ring-brand-500/25 hover:ring-brand-500",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "flex size-12 rotate-45 items-center justify-center rounded-xl transition duration-500 group-hover:rotate-[135deg]",
            dim ? "bg-white/10" : "bg-brand-500",
          )}
        >
          <ServiceIcon name={s.icon} className={cn("size-6 -rotate-45 transition duration-500 group-hover:-rotate-[135deg]", dim ? "text-white" : "text-ink")} />
        </span>
        <span className="stencil text-2xl text-white/15">NJ-0{index + 2}</span>
        <ArrowUpRight className="absolute right-6 top-20 size-5 text-white/40 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-500" aria-hidden />
      </div>
      <h3 className="display mt-7 text-4xl text-white">{tr(s, "title", locale)}</h3>
      <p className="mt-2 flex-1 text-white/75">{tr(s, "short", locale)}</p>
      {s.status !== "ACTIVE" && (
        <div className="mt-5">
          <StatusBadge status={s.status} label={labels.status[s.status]} />
        </div>
      )}
    </Link>
  );
}

/* ---------- Grille complète (accueil + page Services) ---------- */
export async function ServicesGrid() {
  const [t, locale, services] = await Promise.all([getTranslations("Services"), getLocale(), getServices()]);
  const labels: Labels = {
    more: t("more"),
    featured: t("featured"),
    status: { ACTIVE: t("statusActive"), DEVELOPING: t("statusDeveloping"), FUTURE: t("statusFuture") },
  };
  // Le pôle mis en avant = le premier pôle actif (Sourcing)
  const featured = services.find((s) => s.status === "ACTIVE") ?? services[0];
  const rest = services.filter((s) => s.id !== featured?.id);

  return (
    <div className="grid gap-5 lg:auto-rows-fr lg:grid-cols-3">
      {featured && (
        <Reveal className="lg:col-span-2 lg:row-span-2">
          <FeaturedCard s={featured} locale={locale} labels={labels} />
        </Reveal>
      )}
      {rest.map((s, i) => (
        <Reveal key={s.id} delay={0.06 * i}>
          <ServiceCard s={s} locale={locale} labels={labels} index={i} />
        </Reveal>
      ))}
      {/* Carte "besoin spécifique" : complète la grille et ouvre la porte à tout projet */}
      <Reveal delay={0.06 * rest.length}>
        <Link
          href="/devis"
          className="btn-gold group flex h-full flex-col justify-between rounded-[1.75rem] p-7 transition duration-500 hover:-translate-y-1"
        >
          <p className="display text-4xl leading-[0.95] text-ink">{t("customTitle")}</p>
          <div>
            <p className="mt-4 text-ink/80">{t("customText")}</p>
            <span className="mt-5 inline-flex items-center gap-2 font-bold text-ink">
              {t("customCta")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </div>
        </Link>
      </Reveal>
    </div>
  );
}

/* ---------- Section d'accueil : en-tête intégré + grille ---------- */
export async function ServicesSection() {
  const t = await getTranslations("Services");
  return (
    <section id="services" className="tone-dark grain relative overflow-hidden bg-ink py-24 text-white sm:py-32" aria-labelledby="services-title">
      <div className="pointer-events-none absolute -right-40 top-0 size-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(247_202_15/0.12),transparent)]" aria-hidden />
      <div className="container-site relative z-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2 id="services-title" className="display mt-6 text-[2.6rem] leading-[0.95] text-white sm:text-6xl lg:text-7xl">
              {t.rich("title", { m: mark })}
            </h2>
            <p className="mt-6 text-lg text-white/75">{t("subtitle")}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <Link href="/services" className="group inline-flex min-h-11 items-center gap-2 font-bold text-white">
              <span className="border-b-2 border-brand-500">{t("all")}</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </Reveal>
        </div>
        <div className="mt-12">
          <ServicesGrid />
        </div>
      </div>
    </section>
  );
}
