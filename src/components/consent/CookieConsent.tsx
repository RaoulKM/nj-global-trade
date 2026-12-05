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
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-xl rounded-3xl border border-white/10 bg-ink/95 p-5 text-white shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] backdrop-blur-xl sm:bottom-5 sm:left-5 sm:right-auto sm:p-6"
          data-lenis-prevent
        >
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-ink">
              <Cookie className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="display text-2xl text-white">{t("title")}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-white/75">
                {t.rich("text", {
                  link: (c) => (
                    <Link href="/cookies" className="underline decoration-brand-500 underline-offset-2 hover:text-white">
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
                className="-mr-1 -mt-1 flex size-10 shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-white/10"
              >
                <X className="size-5" />
              </button>
            )}
          </div>

          {details && (
            <ul className="mt-5 space-y-3">
              <li className="rounded-2xl bg-white/[0.05] p-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-bold">{t("essentialTitle")}</p>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">{t("alwaysOn")}</span>
                </div>
                <p className="mt-1 text-sm text-white/70">{t("essentialText")}</p>
              </li>
              <li className="rounded-2xl bg-white/[0.05] p-4">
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
                      analytics ? "bg-brand-500" : "bg-white/20",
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
                <p className="mt-1 text-sm text-white/70">{t("analyticsText")}</p>
              </li>
            </ul>
          )}

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            {details ? (
              <button type="button" onClick={() => choose(analytics)} className="btn-gold min-h-11 flex-1 rounded-xl px-5 text-sm font-extrabold">
                {t("save")}
              </button>
            ) : (
              <>
                <button type="button" onClick={() => choose(true)} className="btn-gold min-h-11 flex-1 rounded-xl px-5 text-sm font-extrabold">
                  {t("acceptAll")}
                </button>
                <button
                  type="button"
                  onClick={() => choose(false)}
                  className="min-h-11 flex-1 rounded-xl border border-white/25 px-5 text-sm font-bold transition hover:bg-white/10"
                >
                  {t("rejectAll")}
                </button>
              </>
            )}
            {!details && (
              <button
                type="button"
                onClick={() => setDetails(true)}
                className="min-h-11 rounded-xl px-4 text-sm font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"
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
