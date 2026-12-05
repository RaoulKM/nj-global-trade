"use client";

import Image from "next/image";
import { m, type PanInfo } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { EASE, Reveal, mark } from "@/components/motion";
import type { RealisationData } from "@/lib/data";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { cn, tr } from "@/lib/utils";

/** Badges d'une réalisation : catégorie (pôle), "À la une", année */
export function RealisationBadges({ item, className }: { item: RealisationData; className?: string }) {
  const t = useTranslations("Realisations");
  const locale = useLocale();
  const year = new Date(item.date).getFullYear();
  return (
    <ul className={cn("flex flex-wrap items-center gap-1.5", className)} aria-label={t("badges")}>
      <li className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-ink shadow">
        <ServiceIcon name={item.service?.icon ?? "package"} className="size-3.5" aria-hidden />
        {item.service ? tr(item.service, "title", locale) : t("other")}
      </li>
      {item.featured && (
        <li className="rounded-full bg-cinnabar-700 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow">
          {t("featured")}
        </li>
      )}
      {year > 2000 && (
        <li className="rounded-full bg-ink/80 px-3 py-1 text-[11px] font-bold text-white ring-1 ring-white/20 backdrop-blur">
          {year}
        </li>
      )}
    </ul>
  );
}

/** Carte d'une réalisation (cadre noir comme la maquette) */
export function RealisationCard({ item, active = true, headingLevel = 3 }: { item: RealisationData; active?: boolean; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const t = useTranslations("Realisations");
  const locale = useLocale();
  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border-2 bg-ink p-2.5 transition-colors duration-500",
        active ? "border-brand-500 shadow-[0_30px_60px_-25px_rgb(0_0_0/0.6)]" : "border-ink",
      )}
    >
      <div className="group/img relative aspect-[4/3] overflow-hidden rounded-xl bg-white">
        {/* Les 3 petits traits jaunes de la maquette */}
        <div className="absolute left-1/2 top-3 z-10 flex -translate-x-1/2 gap-1.5" aria-hidden>
          <span className="h-1 w-3 rounded-full bg-brand-500" />
          <span className="h-1 w-5 rounded-full bg-brand-500" />
          <span className="h-1 w-3 rounded-full bg-brand-500" />
        </div>
        <Image
          src={item.coverImage}
          alt={tr(item, "title", locale)}
          fill
          sizes="(max-width: 768px) 90vw, 40vw"
          className="object-cover transition duration-700 group-hover/img:scale-105"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/80 to-transparent" aria-hidden />
        <RealisationBadges item={item} className="absolute bottom-3 left-3 right-3 z-10" />
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-6 text-center">
        <H className="display text-3xl text-brand-500">{tr(item, "title", locale)}</H>
        <p className="mt-3 line-clamp-2 text-sm text-white/70">{tr(item, "excerpt", locale)}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <Link
            href={`/realisations/${item.slug}`}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-neutral-200 px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-500"
            tabIndex={active ? 0 : -1}
          >
            {t("details")} <ArrowRight className="size-4" />
          </Link>
          <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-brand-700 px-3.5 py-1.5 text-xs text-white" title={item.location}>
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{item.location}</span>
          </span>
        </div>
      </div>
    </article>
  );
}

/** Carrousel "coverflow" : carte centrale mise en avant, voisines assombries */
export function RealisationsCarousel({ items }: { items: RealisationData[] }) {
  const t = useTranslations("Realisations");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;

  const go = useCallback((dir: number) => setIndex((i) => (i + dir + count) % count), [count]);

  // Défilement automatique
  useEffect(() => {
    if (count < 2 || paused) return;
    const id = setInterval(() => go(1), 5000);
    return () => clearInterval(id);
  }, [count, paused, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(1);
    else if (info.offset.x > 60) go(-1);
  };

  return (
    <section className="py-20 sm:py-28" id="realisations">
      <div className="container-site">
        <Reveal className="text-center">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 className="display mt-6 text-center text-[2.6rem] leading-[0.95] text-ink sm:text-6xl lg:text-7xl">{t.rich("title", { m: mark })}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mx-auto mt-6 max-w-2xl text-center text-lg text-ink-muted sm:text-xl">{t("subtitle")}</p>
        </Reveal>

        {count === 0 ? (
          <p className="mt-16 text-center text-ink-subtle">{t("empty")}</p>
        ) : (
          <Reveal delay={0.2}>
            <div
              className="relative mx-auto mt-14 h-[30rem] max-w-6xl sm:h-[34rem]"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              {items.map((item, i) => {
                // position relative à la carte active (-1, 0, 1)
                let offset = i - index;
                if (offset > count / 2) offset -= count;
                if (offset < -count / 2) offset += count;
                const visible = Math.abs(offset) <= 1;
                const active = offset === 0;

                return (
                  <m.div
                    key={item.id}
                    className="absolute left-1/2 top-0 w-[86%] max-w-[26rem] sm:w-[60%] lg:w-[36%]"
                    style={{ zIndex: active ? 20 : 10 }}
                    initial={false}
                    animate={{
                      x: `calc(-50% + ${offset * 82}%)`,
                      y: active ? 0 : 40,
                      scale: active ? 1 : 0.88,
                      opacity: visible ? (active ? 1 : 0.45) : 0,
                      filter: active ? "brightness(1)" : "brightness(0.55)",
                    }}
                    transition={{ duration: 0.7, ease: EASE }}
                    drag={active && count > 1 ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.25}
                    onDragEnd={onDragEnd}
                    onClick={() => !active && setIndex(i)}
                    aria-hidden={!active}
                  >
                    <div className={cn(!active && "cursor-pointer")}>
                      <RealisationCard item={item} active={active} />
                    </div>
                  </m.div>
                );
              })}

              {count > 1 && (
                <>
                  <button
                    onClick={() => go(-1)}
                    aria-label="Précédent"
                    className="absolute left-0 top-1/2 z-30 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-card transition hover:bg-brand-500 md:flex"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    onClick={() => go(1)}
                    aria-label="Suivant"
                    className="absolute right-0 top-1/2 z-30 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-card transition hover:bg-brand-500 md:flex"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}
            </div>
          </Reveal>
        )}

        {/* Points + Voir plus */}
        <div className="relative mt-8 flex flex-col items-center justify-center sm:flex-row">
          {count > 1 && (
            <div className="flex max-w-full flex-wrap items-center justify-center gap-x-1 sm:gap-2">
              {items.map((item, i) => (
                <button key={item.id} onClick={() => setIndex(i)} aria-label={`${i + 1} / ${count}`} aria-current={i === index} className="flex min-h-11 items-center p-1.5">
                  <m.span
                    className="block h-2.5 rounded-full bg-brand-500"
                    animate={{ width: i === index ? 22 : 28, height: i === index ? 22 : 8, opacity: i === index ? 1 : 0.8 }}
                    transition={{ duration: 0.4 }}
                  />
                </button>
              ))}
            </div>
          )}
          <Link
            href="/realisations"
            className="group inline-flex min-h-11 items-center gap-2 text-lg font-bold text-brand-700 hover:text-ink max-sm:mt-4 sm:absolute sm:right-0"
          >
            {t("more")}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
