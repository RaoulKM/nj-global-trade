import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/ui";
import { mark } from "@/components/motion";
import { OffersSection } from "@/components/home/OffersSection";
import { HongKongSpotlight } from "@/components/home/HongKongSpotlight";
import { FaqSection } from "@/components/home/FaqSection";
import { CtaSection } from "@/components/home/CtaSection";
import { getFaqs } from "@/lib/data";
import { alternates } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Offers" });
  const tn = await getTranslations({ locale, namespace: "Nav" });
  return { alternates: alternates(locale, "/tarifs"), title: tn("pricing"), description: t("pageSubtitle") };
}

export const revalidate = 60;

export default async function PricingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tn, faqs] = await Promise.all([getTranslations("Offers"), getTranslations("Nav"), getFaqs()]);

  return (
    <>
      <PageHero
        title={t.rich("title", { m: mark })}
        subtitle={t("pageSubtitle")}
        crumbs={[{ label: tn("home"), href: "/" }, { label: tn("pricing") }]}
      />
      <HongKongSpotlight />
      <OffersSection variant="full" />
      <FaqSection faqs={faqs.slice(0, 4)} />
      <CtaSection />
    </>
  );
}
