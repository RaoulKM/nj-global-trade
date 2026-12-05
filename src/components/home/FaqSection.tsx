"use client";

import { AnimatePresence, m } from "framer-motion";
import { Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { EASE, Reveal, Stagger, StaggerItem, mark } from "@/components/motion";
import type { FaqData } from "@/lib/data";
import { cn, tr } from "@/lib/utils";

export function FaqAccordion({ faqs, headingLevel = 3 }: { faqs: FaqData[]; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const locale = useLocale();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <Stagger className="border-b-2 border-brand-700">
      {faqs.map((f) => {
        const isOpen = open === f.id;
        return (
          <StaggerItem key={f.id} className="border-t-2 border-brand-700">
            <H>
              <button
                onClick={() => setOpen(isOpen ? null : f.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-semibold text-ink transition hover:text-brand-700 sm:py-7"
              >
                {tr(f, "question", locale)}
                <m.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-brand-700 text-brand-700 transition-colors",
                    isOpen && "border-brand-500 bg-brand-500 text-ink",
                  )}
                >
                  <Plus className="size-5" />
                </m.span>
              </button>
            </H>
            <AnimatePresence initial={false}>
              {isOpen && (
                <m.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="pb-7 pr-14 leading-relaxed text-ink-muted">{tr(f, "answer", locale)}</p>
                </m.div>
              )}
            </AnimatePresence>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}

export function FaqSection({ faqs, showAllLink = true }: { faqs: FaqData[]; showAllLink?: boolean }) {
  const t = useTranslations("Faq");
  return (
    <section className="py-20 sm:py-28" id="faq">
      <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <Reveal>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2 className="display mt-6 text-[2.6rem] leading-[0.95] text-ink sm:text-6xl lg:text-7xl">{t.rich("title", { m: mark })}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-10 text-xl text-ink">{t("subtitle")}</p>
          </Reveal>
          {showAllLink && (
            <Reveal delay={0.2}>
              <Link href="/faq" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold text-brand-700 hover:text-ink">
                <span className="border-b-2 border-brand-500">{t("all")}</span> <span aria-hidden>→</span>
              </Link>
            </Reveal>
          )}
        </div>
        <FaqAccordion faqs={faqs} />
      </div>
    </section>
  );
}
