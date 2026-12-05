import { alternates } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/ui";
import { mark } from "@/components/motion";
import { RealisationsGrid } from "@/components/realisations/RealisationsGrid";
import { CtaSection } from "@/components/home/CtaSection";
import { getRealisations } from "@/lib/data";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Realisations" });
  const tn = await getTranslations({ locale, namespace: "Nav" });
  return { alternates: alternates(locale, "/realisations"), title: tn("realisations"), description: t("pageSubtitle") };
}

export const revalidate = 60;

export default async function RealisationsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tn, items] = await Promise.all([
    getTranslations("Realisations"),
    getTranslations("Nav"),
    getRealisations(),
  ]);

  return (
    <>
      <PageHero
        title={t.rich("title", { m: mark })}
        subtitle={t("pageSubtitle")}
        crumbs={[{ label: tn("home"), href: "/" }, { label: tn("realisations") }]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-site">
          {items.length === 0 ? (
            <p className="py-20 text-center text-ink-subtle">{t("empty")}</p>
          ) : (
            <RealisationsGrid items={items} />
          )}
        </div>
      </section>

      <CtaSection />
    </>
  );
}
