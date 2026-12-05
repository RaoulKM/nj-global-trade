import { Clock, House, Mail, MapPin, Phone } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Reveal, Stagger, StaggerItem, mark } from "@/components/motion";
import { LazyContactForm } from "@/components/forms/LazyContactForm";
import { OfficeMapButton, type MapOffice } from "@/components/map/OfficeMapButton";
import { SocialLinks } from "@/components/social/SocialLinks";
import { getOffices, getSettings } from "@/lib/data";
import { telLink } from "@/lib/whatsapp";
import { tr } from "@/lib/utils";

export async function ContactSection({ withTitle = true }: { withTitle?: boolean }) {
  const [t, locale, settings, offices] = await Promise.all([
    getTranslations("Contact"),
    getLocale(),
    getSettings(),
    getOffices(),
  ]);
  const main = offices.find((o) => o.isMain) ?? offices[0];
  const agencies = offices.filter((o) => o.id !== main?.id);
  const toMap = (o: (typeof offices)[number]): MapOffice => ({
    city: o.city,
    country: locale === "en" ? o.countryEn : o.country,
    address: o.address,
    latitude: o.latitude ?? null,
    longitude: o.longitude ?? null,
  });

  const infos = [
    main && { icon: MapPin, label: t("address"), value: "", office: toMap(main) },
    { icon: Phone, label: t("phone"), value: settings.phone, href: telLink(settings.phone) },
    { icon: Mail, label: t("email"), value: settings.email, href: `mailto:${settings.email}`, underline: true },
    { icon: Clock, label: t("hours"), value: tr(settings, "hours", locale) },
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: string; href?: string; underline?: boolean; office?: MapOffice }[];

  return (
    <section className="tone-dark grain relative overflow-hidden bg-ink py-24 sm:py-32" id="contact" data-wa-hide aria-labelledby={withTitle ? "contact-title" : "contact-form-title"}>
      <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="container-site relative z-10">
        {withTitle && (
          <Reveal className="text-center">
            <p className="eyebrow">Contact</p>
            <h2 id="contact-title" className="display mt-6 text-center text-[2.6rem] leading-[0.95] text-white sm:text-6xl lg:text-7xl">{t.rich("title", { m: mark })}</h2>
          </Reveal>
        )}

        <div className={`grid gap-16 lg:grid-cols-2 lg:gap-24 ${withTitle ? "mt-16" : "mt-4"}`}>
          {/* Coordonnées (min-w-0 : évite que le contenu élargisse la grille sur mobile) */}
          <div className="min-w-0">
            <Stagger className="space-y-6">
              {infos.map(({ icon: Icon, label, value, href, underline, office }) => (
                <StaggerItem key={label} direction="right">
                  <div className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] ring-1 ring-white/10">
                      <Icon className="size-5 text-brand-500" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">{label}</p>
                      {office ? (
                        <OfficeMapButton
                          office={office}
                          variant="link"
                          className="mt-0.5 inline-flex min-h-8 items-center text-base font-semibold text-white underline decoration-brand-500/60 underline-offset-4 transition hover:text-brand-300"
                        />
                      ) : href ? (
                        <a
                          href={href}
                          target={href.startsWith("http") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className={`mt-0.5 inline-flex min-h-8 items-center break-all text-base font-semibold text-white transition hover:text-brand-300 ${underline ? "underline decoration-brand-500/60 underline-offset-4" : ""}`}
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="mt-0.5 text-base font-semibold text-white">{value}</p>
                      )}
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>

            <SocialLinks settings={settings} className="mt-8" />

            {/* Agences (Douala, Zhenjiang...) */}
            <div className="mt-10 space-y-3">
              {agencies.map((o, i) => (
                <Reveal key={o.id} delay={0.1 * i}>
                  <div className="glass flex items-center gap-4 rounded-2xl p-4 transition hover:border-brand-500/50 sm:p-5">
                    <House className="size-8 shrink-0 text-brand-500" strokeWidth={1.6} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">{t("agency")}</p>
                      <p className="mt-0.5 font-bold text-brand-500">
                        {o.city} - {locale === "en" ? o.countryEn : o.country}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-white/75" title={o.address}>
                        {o.address}
                      </p>
                    </div>
                    <OfficeMapButton office={toMap(o)} />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Formulaire */}
          <Reveal direction="left" distance={50} className="min-w-0">
            {/* h3 sous le titre de section, h2 quand la section n'a pas de titre (page /contact) */}
            {withTitle ? (
              <h3 id="contact-form-title" className="display mb-8 text-center text-[2rem] leading-none sm:text-4xl text-brand-500 [overflow-wrap:anywhere]">{t("formTitle")}</h3>
            ) : (
              <h2 id="contact-form-title" className="display mb-8 text-center text-[2rem] leading-none sm:text-4xl text-brand-500 [overflow-wrap:anywhere]">{t("formTitle")}</h2>
            )}
            <LazyContactForm tone="dark" whatsapp={settings.whatsapp} email={settings.email} />
            <noscript>
              <p className="mt-6 text-center text-white/80">
                <a href={`mailto:${settings.email}`} className="underline">{settings.email}</a>
              </p>
            </noscript>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
