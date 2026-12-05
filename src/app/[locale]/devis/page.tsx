import { alternates } from "@/lib/seo";
import type { Metadata } from "next";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { DevisForm } from "@/components/forms/DevisForm";
import { getOffers, getServices, getSettings } from "@/lib/data";
import { tr } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";
import { activePromo } from "@/lib/promo";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string; formule?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Devis" });
  return { alternates: alternates(locale, "/devis"), title: t("title"), description: t("subtitle") };
}

export default async function DevisPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { service, formule } = await searchParams;
  setRequestLocale(locale);

  const [t, tn, services, settings] = await Promise.all([
    getTranslations("Devis"),
    getTranslations("Nav"),
    getServices(),
    getSettings(),
  ]);
  // Arrivée depuis une formule (/tarifs) : le besoin est pré-rempli
  const offer = formule ? (await getOffers()).find((o) => o.slug === formule) : undefined;
  const promo = offer ? activePromo(offer, locale) : null;
  const defaultProduct = offer
    ? `${t("offerPrefill", { title: tr(offer, "title", locale) })} — ${promo ? `${promo.price} (${promo.label ?? "promo"}, ${locale === "en" ? "instead of" : "au lieu de"} ${promo.oldPrice})` : tr(offer, "price", locale)}\n`
    : undefined;

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} crumbs={[{ label: tn("home"), href: "/" }, { label: t("title") }]} />

      <section className="relative overflow-hidden bg-cream py-16 sm:py-24">
        <div className="pointer-events-none absolute -right-40 top-20 size-[28rem] rounded-full bg-brand-100" />
        <div className="container-site relative grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-16">
          <Reveal className="min-w-0">
            <DevisForm
              services={services.map((s) => ({ slug: s.slug, title: tr(s, "title", locale) }))}
              defaultService={service}
              defaultProduct={defaultProduct}
              whatsapp={settings.whatsapp}
              email={settings.email}
            />
          </Reveal>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal direction="left">
              <div className="tone-dark rounded-3xl bg-ink p-8 text-white">
                <h2 className="text-xl font-bold text-brand-500">{t("whyUs")}</h2>
                <Stagger className="mt-6 space-y-4">
                  {[t("why1"), t("why2"), t("why3")].map((w) => (
                    <StaggerItem key={w} direction="left" distance={15}>
                      <p className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-500" />
                        {w}
                      </p>
                    </StaggerItem>
                  ))}
                </Stagger>
                <p className="mt-8 text-sm text-white/80">{t("fast")}</p>
                <a
                  href={whatsappLink(settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 py-3 text-sm font-semibold text-white"
                >
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}
