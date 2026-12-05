import { getLocale, getTranslations } from "next-intl/server";
import { PageHero } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { getOffices, getSettings } from "@/lib/data";
import { cookiePolicy, legalNotice, privacyPolicy } from "@/content/legal";
import { ManageCookiesButton } from "@/components/consent/CookieConsent";

/** Page légale commune (mentions légales / confidentialité) */
export async function LegalPage({ kind }: { kind: "notice" | "privacy" | "cookies" }) {
  const [locale, t, tn, settings, offices] = await Promise.all([
    getLocale(),
    getTranslations("Legal"),
    getTranslations("Nav"),
    getSettings(),
    getOffices(),
  ]);
  const main = offices.find((o) => o.isMain) ?? offices[0];
  const country = (o: (typeof offices)[number]) => (locale === "en" ? o.countryEn : o.country);
  const ctx = {
    siteName: settings.siteName,
    email: settings.email,
    phone: settings.phone,
    mainAddress: main ? `${main.address}, ${main.city}, ${country(main)}` : "",
    otherOffices: offices
      .filter((o) => o.id !== main?.id)
      .map((o) => `${o.city} (${country(o)})`)
      .join(", "),
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "njglobaltrade.com",
  };
  const sections =
    kind === "notice" ? legalNotice(locale, ctx) : kind === "cookies" ? cookiePolicy(locale, ctx) : privacyPolicy(locale, ctx);
  const title = kind === "notice" ? t("legalTitle") : kind === "cookies" ? t("cookiesTitle") : t("privacyTitle");

  return (
    <>
      <PageHero title={title} crumbs={[{ label: tn("home"), href: "/" }, { label: title }]} />
      <section className="py-16 sm:py-20">
        <div className="container-site max-w-3xl">
          <p className="rounded-xl border border-brand-300 bg-brand-50 p-4 text-sm text-brand-800">{t("draft")}</p>
          <div className="mt-10 space-y-10">
            {sections.map((s) => (
              <Reveal key={s.title}>
                <h2 className="text-xl font-bold sm:text-2xl">{s.title}</h2>
                <div className="mt-3 space-y-3 leading-[1.75]">
                  {s.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
          {kind === "cookies" && (
            <ManageCookiesButton className="btn-gold mt-12 inline-flex min-h-12 items-center rounded-xl px-6 font-extrabold">
              {t("manageCta")}
            </ManageCookiesButton>
          )}
        </div>
      </section>
    </>
  );
}
