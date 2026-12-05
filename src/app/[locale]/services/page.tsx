import { alternates } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/ui";
import { mark } from "@/components/motion";
import { ServicesGrid } from "@/components/home/ServicesSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { CtaSection } from "@/components/home/CtaSection";
import { OffersSection } from "@/components/home/OffersSection";
import { getProcessSteps } from "@/lib/data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Services" });
  const tn = await getTranslations({ locale, namespace: "Nav" });
  return { alternates: alternates(locale, "/services"), title: tn("services"), description: t("pageSubtitle") };
}

export const revalidate = 60;

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tn, steps] = await Promise.all([getTranslations("Services"), getTranslations("Nav"), getProcessSteps()]);

  return (
    <>
      <PageHero
        title={t.rich("title", { m: mark })}
        subtitle={t("pageSubtitle")}
        crumbs={[{ label: tn("home"), href: "/" }, { label: tn("services") }]}
      />

      <section className="tone-dark grain bg-ink py-16 sm:py-24" aria-labelledby="poles-title">
        <div className="container-site relative z-10">
          <h2 id="poles-title" className="sr-only">{t("eyebrow")}</h2>
          <ServicesGrid />
        </div>
      </section>

      <OffersSection />
      <ProcessSection steps={steps} />
      <CtaSection />
    </>
  );
}
