"use client";

import { AnimatePresence, m } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { EASE } from "@/components/motion";
import { RealisationCard } from "@/components/home/RealisationsCarousel";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import type { RealisationData } from "@/lib/data";
import { cn, tr } from "@/lib/utils";

const ALL = "tous";
const OTHER = "autres";
const PARAM = "categorie";

type Category = { slug: string; label: string; icon: string; count: number; order: number };

/**
 * Réalisations classées par catégorie (le pôle d'activité lié dans le dashboard) :
 * filtres avec compteur, animation de réorganisation, filtre conservé dans l'URL (?categorie=…)
 * pour pouvoir partager un lien direct. Sans JavaScript, tous les projets restent visibles.
 */
export function RealisationsGrid({ items }: { items: RealisationData[] }) {
  const t = useTranslations("Realisations");
  const locale = useLocale();
  const [active, setActive] = useState(ALL);

  const categoryOf = (r: RealisationData) => r.service?.slug ?? OTHER;

  const categories = useMemo(() => {
    const map = new Map<string, Category>();
    for (const r of items) {
      const slug = categoryOf(r);
      const current = map.get(slug);
      if (current) current.count++;
      else
        map.set(slug, {
          slug,
          label: r.service ? tr(r.service, "title", locale) : t("other"),
          icon: r.service?.icon ?? "package",
          count: 1,
          order: r.service?.order ?? 999,
        });
    }
    return [...map.values()].sort((a, b) => a.order - b.order);
  }, [items, locale, t]);

  // Filtre initial depuis l'URL (lien partagé)
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get(PARAM);
    if (fromUrl && categories.some((c) => c.slug === fromUrl)) setActive(fromUrl);
  }, [categories]);

  const select = (slug: string) => {
    setActive(slug);
    const url = new URL(window.location.href);
    if (slug === ALL) url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, slug);
    window.history.replaceState(window.history.state, "", url);
  };

  const visible = active === ALL ? items : items.filter((r) => categoryOf(r) === active);

  return (
    <div>
      {/* Filtres (affichés seulement s'il y a au moins 2 catégories) */}
      {categories.length > 1 && (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" data-lenis-prevent>
          <div role="group" aria-label={t("filterLabel")} className="flex w-max gap-2 sm:w-auto sm:flex-wrap sm:justify-center">
            {[{ slug: ALL, label: t("all"), icon: "", count: items.length, order: -1 }, ...categories].map((c) => {
              const on = active === c.slug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => select(c.slug)}
                  aria-pressed={on}
                  className={cn(
                    "relative inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors",
                    on ? "text-ink" : "bg-white text-ink-muted ring-1 ring-ink/10 hover:text-ink hover:ring-ink/30",
                  )}
                >
                  {on && (
                    <m.span
                      layoutId="real-filter"
                      className="absolute inset-0 -z-0 rounded-full bg-brand-500 shadow-[0_8px_20px_-8px_rgb(247_202_15/0.8)]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    {c.icon && <ServiceIcon name={c.icon} className="size-4" aria-hidden />}
                    {c.label}
                    <span className={cn("rounded-full px-2 py-0.5 text-[11px]", on ? "bg-ink text-white" : "bg-ink/5 text-ink-muted")}>
                      {c.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {t("results", { count: visible.length })}
      </p>

      <m.ul layout className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((item) => (
            <m.li
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="h-full transition-transform duration-500 hover:-translate-y-2"
            >
              <RealisationCard item={item} headingLevel={2} />
            </m.li>
          ))}
        </AnimatePresence>
      </m.ul>
    </div>
  );
}
