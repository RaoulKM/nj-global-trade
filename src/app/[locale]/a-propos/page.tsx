import { alternates } from "@/lib/seo";
import type { Metadata } from "next";
import { Gem, HeartHandshake, MapPin, ShieldCheck, TrendingUp } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/ui";
import { Reveal, Stagger, StaggerItem, mark } from "@/components/motion";
import { AboutSection, Differences } from "@/components/home/AboutBlocks";
import { CtaSection } from "@/components/home/CtaSection";
import { getOffices } from "@/lib/data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Nav" });
  const ta = await getTranslations({ locale, namespace: "AboutPage" });
  return { alternates: alternates(locale, "/a-propos"), title: t("about"), description: ta("subtitle") };
}

export const revalidate = 60;

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tn, offices] = await Promise.all([getTranslations("AboutPage"), getTranslations("Nav"), getOffices()]);

  const values = [
    { icon: ShieldCheck, title: t("v1"), text: t("v1Text") },
    { icon: HeartHandshake, title: t("v2"), text: t("v2Text") },
    { icon: Gem, title: t("v3"), text: t("v3Text") },
    { icon: TrendingUp, title: t("v4"), text: t("v4Text") },
  ];

  return (
    <>
      <PageHero title={tn("about")} subtitle={t("subtitle")} crumbs={[{ label: tn("home"), href: "/" }, { label: tn("about") }]} />
      <AboutSection />

      {/* Valeurs */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="container-site">
          <Reveal>
            <h2 className="text-center text-3xl font-bold sm:text-4xl lg:text-5xl">{t.rich("valuesTitle", { m: mark })}</h2>
          </Reveal>
          <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title}>
                <div className="group h-full rounded-3xl bg-white p-8 shadow-card transition duration-500 hover:-translate-y-2">
                  <span className="flex size-14 rotate-45 items-center justify-center rounded-xl bg-brand-500 transition duration-500 group-hover:rotate-[135deg]">
                    <Icon className="size-7 -rotate-45 text-ink transition duration-500 group-hover:-rotate-[135deg]" />
                  </span>
                  <h3 className="mt-7 text-xl font-bold">{title}</h3>
                  <p className="mt-3 leading-[1.7]">{text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <Differences />

      {/* Présence */}
      <section className="tone-dark bg-ink py-20 sm:py-24">
        <div className="container-site">
          <Reveal className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">{t.rich("presenceTitle", { m: mark })}</h2>
            <p className="mt-6 text-lg text-white/85">{t("presenceText")}</p>
          </Reveal>
          <Stagger className="mt-14 grid gap-6 md:grid-cols-3">
            {offices.map((o) => (
              <StaggerItem key={o.id}>
                <div className="h-full rounded-3xl border border-white/10 bg-white/[0.03] p-8 transition hover:border-brand-500/60">
                  <MapPin className="size-9 text-brand-500" />
                  <h3 className="mt-5 text-2xl font-bold text-white">{o.city}</h3>
                  <p className="text-brand-500">{locale === "en" ? o.countryEn : o.country}</p>
                  <p className="mt-4 text-sm leading-relaxed text-white/75">{o.address}</p>
                  {o.phone && <p className="mt-4 text-sm font-semibold text-white">{o.phone}</p>}
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaSection />
    </>
  );
}
