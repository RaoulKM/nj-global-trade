import Image from "next/image";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion";
import { BrushText } from "@/components/ui/Chinese";
import { getOffices, getServices, getSettings } from "@/lib/data";
import { serviceHref } from "@/lib/service-href";
import { telLink } from "@/lib/whatsapp";
import { tr } from "@/lib/utils";
import { NewsletterForm } from "./NewsletterForm";
import { SocialLinks } from "@/components/social/SocialLinks";
import { ManageCookiesButton } from "@/components/consent/CookieConsent";

export async function Footer() {
  const [t, tn, locale, settings, services, offices] = await Promise.all([
    getTranslations("Footer"),
    getTranslations("Nav"),
    getLocale(),
    getSettings(),
    getServices(),
    getOffices(),
  ]);
  const main = offices.find((o) => o.isMain) ?? offices[0];

  const nav = [
    { href: "/", label: tn("home") },
    { href: "/a-propos", label: tn("about") },
    { href: "/services", label: tn("services") },
    { href: "/tarifs", label: tn("pricing") },
    { href: "/societe-hong-kong", label: tn("hongKong") },
    { href: "/realisations", label: tn("realisations") },
    { href: "/faq", label: tn("faq") },
    { href: "/contact", label: tn("contact") },
  ];

  const linkCls = "inline-flex min-h-11 items-center text-[15px] text-white/75 transition hover:translate-x-1 hover:text-brand-500";

  return (
    <footer className="tone-dark grain relative overflow-hidden bg-ink text-white" data-wa-hide>
      <div className="h-1.5 bg-gradient-to-r from-brand-500 via-brand-300 to-cinnabar-500" aria-hidden />

      <div className="container-site relative z-10 grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <Reveal>
          <Image src="/images/logo-light.webp" alt="NJ Global Trade Co. Ltd" width={520} height={243} className="h-16 w-auto sm:h-20" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/70">{t("tagline")}</p>
          <ul className="mt-6 space-y-1 text-[15px] text-white/80">
            {main && (
              <li className="flex min-h-11 items-center gap-3">
                <MapPin className="size-4 shrink-0 text-brand-500" />
                {main.city}, {locale === "en" ? main.countryEn : main.country}
              </li>
            )}
            <li className="flex items-center gap-3">
              <Phone className="size-4 shrink-0 text-brand-500" />
              <a href={telLink(settings.phone)} className="inline-flex min-h-11 items-center hover:text-brand-500">
                {settings.phone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="size-4 shrink-0 text-brand-500" />
              <a href={`mailto:${settings.email}`} className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-brand-500">
                {settings.email}
              </a>
            </li>
            <li className="flex min-h-11 items-center gap-3">
              <Clock className="size-4 shrink-0 text-brand-500" />
              {tr(settings, "hours", locale)}
            </li>
          </ul>
          <SocialLinks settings={settings} className="mt-6" />
        </Reveal>

        <Reveal delay={0.1}>
          <h3 className="display text-2xl text-white">{t("navigation")}</h3>
          <ul className="mt-4">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={linkCls}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.2}>
          <h3 className="display text-2xl text-white">{t("services")}</h3>
          <ul className="mt-4">
            {services.map((s) => (
              <li key={s.id}>
                <Link href={serviceHref(s)} className={linkCls}>
                  {tr(s, "title", locale)}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.3}>
          <h3 className="display text-2xl text-white">{t("news")}</h3>
          <p className="mt-4 text-sm text-white/70">{t("newsText")}</p>
          <NewsletterForm />
        </Reveal>
      </div>

      {/* Signature géante */}
      <div className="relative z-10 overflow-hidden" aria-hidden>
        <div className="container-site flex flex-col gap-3 pb-6 pt-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:pb-8">
          <p className="-rotate-3 whitespace-nowrap bg-gradient-to-r from-brand-300 via-brand-500 to-cinnabar-500 bg-clip-text px-2 pb-3 pt-2 font-[family-name:var(--font-callig)] text-[19vw] leading-[1.05] text-transparent opacity-90 sm:text-[clamp(4rem,11vw,10rem)]">
            NJ Global
          </p>
          <div className="flex items-center gap-3 sm:mb-3 sm:flex-col sm:items-end">
            <BrushText text="中国非洲" className="h-9 shrink-0 text-cinnabar-500/85 md:h-14" />
            <span className="h-px flex-1 bg-gradient-to-r from-cinnabar-500/40 to-transparent sm:hidden" />
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div className="container-site flex flex-col items-center justify-between gap-3 py-6 text-sm text-white/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. {t("rights")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5">
            <Link href="/mentions-legales" className="inline-flex min-h-11 items-center hover:text-brand-500">{t("legal")}</Link>
            <Link href="/confidentialite" className="inline-flex min-h-11 items-center hover:text-brand-500">{t("privacy")}</Link>
            <Link href="/cookies" className="inline-flex min-h-11 items-center hover:text-brand-500">{t("cookies")}</Link>
            <ManageCookiesButton className="inline-flex min-h-11 items-center underline-offset-4 hover:text-brand-500 hover:underline">
              {t("manageCookies")}
            </ManageCookiesButton>
          </div>
        </div>
      </div>
    </footer>
  );
}
