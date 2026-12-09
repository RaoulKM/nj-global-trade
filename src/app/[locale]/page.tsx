import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { alternates } from "@/lib/seo";
import { OrganizationJsonLd } from "@/components/seo/OrganizationJsonLd";
import { Hero } from "@/components/home/Hero";
import { AboutSection, Differences } from "@/components/home/AboutBlocks";
import { ServicesSection } from "@/components/home/ServicesSection";
import { OffersSection } from "@/components/home/OffersSection";
import { HongKongSpotlight } from "@/components/home/HongKongSpotlight";
import { CapabilitiesMarquee } from "@/components/home/CapabilitiesMarquee";
import { ProcessSection } from "@/components/home/ProcessSection";
import { WorldSection } from "@/components/home/WorldSection";
import { RealisationsCarousel } from "@/components/home/RealisationsCarousel";
import { CtaSection } from "@/components/home/CtaSection";
import { FaqSection } from "@/components/home/FaqSection";
import { ContactSection } from "@/components/home/ContactSection";
import { getFaqs, getOffices, getProcessSteps, getRealisations, getSettings } from "@/lib/data";

// Le contenu vient de la base : rafraîchi toutes les 60 s (et à chaque modif du dashboard, étape 4)
export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: alternates(locale, "/") };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [steps, realisations, faqs, settings, offices] = await Promise.all([
    getProcessSteps(),
    getRealisations({ featured: true, take: 8 }),
    getFaqs(),
    getSettings(),
    getOffices(),
  ]);

  // "Guangzhou, Zhenjiang et Douala" — construit depuis les vrais bureaux
  const cityList = new Intl.ListFormat(locale === "en" ? "en" : "fr", { style: "long", type: "conjunction" }).format(
    offices.map((o) => o.city),
  );

  return (
    <>
      <OrganizationJsonLd locale={locale} />
      <Hero whatsapp={settings.whatsapp} cities={cityList} locale={locale} />
      <CapabilitiesMarquee />
      <AboutSection />
      <ServicesSection />
      <OffersSection />
      <HongKongSpotlight />
      <ProcessSection steps={steps} />
      <Differences />
      <WorldSection />
      <RealisationsCarousel items={realisations} />
      <CtaSection />
      <FaqSection faqs={faqs.slice(0, 4)} />
      <ContactSection />
    </>
  );
}
