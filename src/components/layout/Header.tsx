"use client";

import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import { ArrowRight, Menu, MessageCircle, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { EASE, Magnetic, ScrollProgress } from "@/components/motion";
import { NavProgress } from "./NavProgress";
import { cn } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";

const NAV = [
  { href: "/", key: "home" },
  { href: "/a-propos", key: "about" },
  { href: "/services", key: "services" },
  { href: "/tarifs", key: "pricing" },
  { href: "/realisations", key: "realisations" },
  { href: "/contact", key: "contact" },
] as const;

const MOBILE_EXTRA = [
  { href: "/societe-hong-kong", key: "hongKong" },
  { href: "/faq", key: "faq" },
] as const;

export function Header({ whatsapp }: { whatsapp: string }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // Toutes les pages commencent sur fond noir : header transparent en haut, verre fumé au scroll
  const solid = scrolled;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* Entrée du header en CSS (visible même sans JS) */}
      <header
        className={cn(
          "anim-header fixed inset-x-0 top-0 z-50 transition-[background-color,padding,box-shadow] duration-500",
          solid ? "border-b border-white/10 bg-ink/80 py-2 shadow-[0_10px_40px_-20px_rgb(0_0_0/0.8)] backdrop-blur-xl" : "border-b border-transparent bg-transparent py-4 sm:py-5",
        )}
      >
        <div className="container-site flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo : identique en haut de page et au scroll (identité stable) */}
          <Link href="/" aria-label={`NJ Global Trade — ${t("home")}`} className="flex h-12 shrink-0 items-center">
            <Image src="/images/logo-light.webp" alt="" width={520} height={243} priority className="h-11 w-auto sm:h-14" />
          </Link>

          {/* Navigation desktop */}
          <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "relative px-3.5 py-2.5 text-[15px] font-medium transition-colors xl:px-4",
                  isActive(item.href) ? "text-white" : "text-white/70 hover:text-white",
                )}
              >
                {t(item.key)}
                {isActive(item.href) && (
                  <m.span
                    layoutId="nav-underline"
                    className="absolute inset-x-3.5 bottom-1 h-[3px] rounded-full bg-brand-500 xl:inset-x-4"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <LanguageSwitcher label={t("langLabel")} />
            <Magnetic strength={0.25} className="hidden md:inline-block">
              <Link
                href="/devis"
                className="btn-gold group inline-flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-extrabold"
              >
                {t("quote")}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Magnetic>
            {/* Devis toujours accessible sur mobile */}
            <Link
              href="/devis"
              className="btn-gold inline-flex h-11 items-center rounded-xl px-3.5 text-sm font-extrabold max-[359px]:hidden md:hidden"
            >
              {t("quoteShort")}
            </Link>
            <button
              onClick={() => setOpen(true)}
              aria-label={t("menu")}
              aria-expanded={open}
              className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 lg:hidden"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
        <ScrollProgress />
        <NavProgress />
      </header>

      {/* Menu mobile */}
      <AnimatePresence>
        {open && (
          <>
            <m.div
              className="fixed inset-0 z-[60] bg-ink/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <m.aside
              role="dialog"
              aria-modal="true"
              aria-label={t("menu")}
              className="grain fixed inset-y-0 right-0 z-[70] flex w-[88%] max-w-sm flex-col bg-ink p-6 text-white lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: EASE }}
              data-lenis-prevent
            >
              <div className="flex items-center justify-between">
                <Image src="/images/logo-light.webp" alt="NJ Global Trade" width={520} height={243} className="h-12 w-auto" />
                <button
                  onClick={() => setOpen(false)}
                  aria-label={t("close")}
                  className="flex size-11 items-center justify-center rounded-full bg-white/10"
                >
                  <X className="size-5" />
                </button>
              </div>

              <m.nav
                aria-label="Navigation mobile"
                className="mt-10 flex flex-col gap-1"
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}
              >
                {[...NAV, ...MOBILE_EXTRA].map((item, i) => (
                  <m.div key={item.href} variants={{ hidden: { opacity: 0, x: 30 }, show: { opacity: 1, x: 0 } }}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-4 py-3.5 text-lg font-semibold transition",
                        isActive(item.href) ? "bg-brand-500 text-ink" : "hover:bg-white/10",
                      )}
                    >
                      <span>
                        <span className="mr-3 font-mono text-xs opacity-50">0{i + 1}</span>
                        {t(item.key)}
                      </span>
                      <ArrowRight className="size-4 opacity-60" />
                    </Link>
                  </m.div>
                ))}
              </m.nav>

              <div className="mt-auto space-y-3">
                <Link href="/devis" className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl py-4 font-extrabold">
                  {t("quote")}
                  <ArrowRight className="size-4" />
                </Link>
                <a
                  href={whatsappLink(whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp py-4 font-semibold text-white"
                >
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
              </div>
            </m.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * Sélecteur FR | EN
 * - la page de l'autre langue est préchargée dès l'arrivée (bascule quasi instantanée)
 * - rideau doré animé pendant la bascule (classes sur <html>, voir globals.css),
 *   levé dès que la nouvelle langue est affichée
 */
function LanguageSwitcher({ label }: { label: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  // Arrivée dans la nouvelle langue : on lève le rideau
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("lang-out")) return;
    root.classList.replace("lang-out", "lang-in");
    const id = window.setTimeout(() => root.classList.remove("lang-in"), 800);
    return () => window.clearTimeout(id);
  }, [locale]);

  // Préchargement de la même page dans l'autre langue (quand le navigateur est libre)
  useEffect(() => {
    const prefetch = () =>
      routing.locales.filter((l) => l !== locale).forEach((l) => router.prefetch(pathname, { locale: l }));
    const id = window.setTimeout(prefetch, 1200);
    return () => window.clearTimeout(id);
  }, [locale, pathname, router]);

  const switchTo = (next: string) => {
    const root = document.documentElement;
    const calm = root.classList.contains("lite") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.dataset.langTo = next.toUpperCase();
    root.classList.remove("lang-in");
    root.classList.add("lang-out");
    // Sécurité : le rideau ne reste jamais bloqué
    window.setTimeout(() => root.classList.remove("lang-out"), 8000);
    window.setTimeout(
      () => startTransition(() => router.replace(pathname, { locale: next, scroll: false })),
      calm ? 0 : 320,
    );
  };

  return (
    <div role="group" aria-label={label} className="relative flex rounded-full bg-white/10 p-1 ring-1 ring-white/15">
      {routing.locales.map((l) => {
        const active = l === locale;
        return (
          <button
            key={l}
            onClick={() => !active && switchTo(l)}
            aria-pressed={active}
            lang={l}
            title={l === "fr" ? "Français" : "English"}
            className={cn(
              "relative z-10 flex h-10 min-w-9 items-center justify-center rounded-full px-2.5 text-xs font-bold uppercase transition-colors sm:min-w-11",
              active ? "text-ink" : "text-white/70 hover:text-white",
            )}
          >
            {active && (
              <m.span
                layoutId="lang-pill"
                className="absolute inset-0 -z-10 rounded-full bg-brand-500"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            {l}
          </button>
        );
      })}
    </div>
  );
}
