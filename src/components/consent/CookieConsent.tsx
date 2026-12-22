"use client";

import { AnimatePresence, m } from "framer-motion";
import { Cookie, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { Link } from "@/i18n/navigation";
import { EASE } from "@/components/motion";
import { OPEN_CONSENT_EVENT, readConsent, saveConsent } from "@/lib/consent";
import { cn } from "@/lib/utils";

/**
 * Bandeau de consentement :
 * - "Tout accepter" et "Tout refuser" au même niveau (aucun choix forcé)
 * - rien n'est mesuré tant que le visiteur n'a pas accepté
 * - réouvrable à tout moment (lien "Gérer les cookies" du footer)
 */
export function CookieConsent() {
  const t = useTranslations("Cookies");
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const titleId = useId();
  const switchId = useId();

  useEffect(() => {
    // Affiché après le chargement pour ne pas gêner le premier affichage
    const id = window.setTimeout(() => {
      if (!readConsent()) setOpen(true);
    }, 1200);
    const reopen = () => {
      setAnalytics(readConsent()?.analytics ?? false);
      setDetails(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
    };
  }, []);

  const choose = (value: boolean) => {
    saveConsent(value);
    setOpen(false);
    setDetails(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <m.section
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-lg rounded-2xl border border-line/70 bg-white/90 p-4 text-ink shadow-[0_10px_30px_-18px_rgb(60_50_20/0.3)] backdrop-blur-xl sm:bottom-4"
          data-lenis-prevent
        >
          <div className="flex items-start gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-brand-700">
              <Cookie className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-sm font-bold text-ink">{t("title")}</h2>
              <p className="mt-0.5 text-[13px] leading-snug text-ink-muted">
                {t.rich("text", {
                  link: (c) => (
                    <Link href="/cookies" className="underline decoration-brand-500 decoration-2 underline-offset-2 hover:text-ink">
                      {c}
                    </Link>
                  ),
                })}
              </p>
            </div>
            {readConsent() && (
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("close")}
                className="-mr-2 -mt-2 flex size-10 shrink-0 items-center justify-center rounded-full text-ink-subtle hover:bg-ink/5"
              >
                <X className="size-5" />
              </button>
            )}
          </div>

          {details && (
            <ul className="mt-5 space-y-3">
              <li className="rounded-xl bg-white p-4 ring-1 ring-line/70">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-bold">{t("essentialTitle")}</p>
                  <span className="rounded-full bg-cream-dark px-3 py-1 text-xs font-semibold text-ink-muted">{t("alwaysOn")}</span>
                </div>
                <p className="mt-1 text-sm text-ink-muted">{t("essentialText")}</p>
              </li>
              <li className="rounded-xl bg-white p-4 ring-1 ring-line/70">
                <div className="flex items-center justify-between gap-4">
                  <label htmlFor={switchId} className="font-bold">{t("analyticsTitle")}</label>
                  <button
                    id={switchId}
                    type="button"
                    role="switch"
                    aria-checked={analytics}
                    onClick={() => setAnalytics((a) => !a)}
                    className={cn(
                      "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                      analytics ? "bg-brand-500" : "bg-line",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute left-0 top-1 size-5 rounded-full bg-white shadow transition-transform",
                        analytics ? "translate-x-6 bg-ink" : "translate-x-1",
                      )}
                    />
                  </button>
                </div>
                <p className="mt-1 text-sm text-ink-muted">{t("analyticsText")}</p>
              </li>
            </ul>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 pl-10">
            {details ? (
              <button type="button" onClick={() => choose(analytics)} className="min-h-9 rounded-full bg-ink px-4 text-[13px] font-bold text-white transition hover:bg-ink-700">
                {t("save")}
              </button>
            ) : (
              <>
                <button type="button" onClick={() => choose(true)} className="min-h-9 rounded-full bg-ink px-4 text-[13px] font-bold text-white transition hover:bg-ink-700">
                  {t("acceptAll")}
                </button>
                <button
                  type="button"
                  onClick={() => choose(false)}
                  className="min-h-9 rounded-full border border-line bg-white px-4 text-[13px] font-bold text-ink transition hover:border-ink/30"
                >
                  {t("rejectAll")}
                </button>
              </>
            )}
            {!details && (
              <button
                type="button"
                onClick={() => setDetails(true)}
                className="min-h-9 rounded-full px-2 text-[13px] font-semibold text-ink-muted underline-offset-4 hover:text-ink hover:underline"
              >
                {t("customize")}
              </button>
            )}
          </div>
        </m.section>
      )}
    </AnimatePresence>
  );
}

/** Lien "Gérer les cookies" (footer, page /cookies) */
export function ManageCookiesButton({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className={className}
    >
      {children}
    </button>
  );
}
