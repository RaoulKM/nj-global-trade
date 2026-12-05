import { alternates } from "@/lib/seo";
import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ButtonLink, PageHero } from "@/components/ui";
import { Reveal, mark } from "@/components/motion";
import { FaqAccordion } from "@/components/home/FaqSection";
import { getFaqs, getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/whatsapp";
import { tr } from "@/lib/utils";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Faq" });
  return { alternates: alternates(locale, "/faq"), title: "FAQ", description: t("pageSubtitle") };
}

export const revalidate = 60;

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tn, faqs, settings] = await Promise.all([
    getTranslations("Faq"),
    getTranslations("Nav"),
    getFaqs(),
    getSettings(),
  ]);

  // Données structurées FAQPage (SEO : affichage enrichi dans Google)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: tr(f, "question", locale),
      acceptedAnswer: { "@type": "Answer", text: tr(f, "answer", locale) },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero title={t.rich("title", { m: mark })} subtitle={t("pageSubtitle")} crumbs={[{ label: tn("home"), href: "/" }, { label: "FAQ" }]} />

      <section className="py-16 sm:py-24">
        <div className="container-site max-w-4xl">
          <FaqAccordion faqs={faqs} headingLevel={2} />

          <Reveal className="mt-16">
            <div className="flex flex-col items-center gap-6 rounded-3xl bg-cream p-8 text-center sm:p-12">
              <h2 className="text-2xl font-bold sm:text-3xl">{t("stillQuestion")}</h2>
              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/contact">{t("askUs")}</ButtonLink>
                <a
                  href={whatsappLink(settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5"
                >
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
