import { alternates } from "@/lib/seo";
import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/ui";
import { Reveal, mark } from "@/components/motion";
import { ContactSection } from "@/components/home/ContactSection";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/whatsapp";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ContactPage" });
  const tn = await getTranslations({ locale, namespace: "Nav" });
  return { alternates: alternates(locale, "/contact"), title: tn("contact"), description: t("subtitle") };
}

export const revalidate = 60;

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tc, tn, settings] = await Promise.all([
    getTranslations("ContactPage"),
    getTranslations("Contact"),
    getTranslations("Nav"),
    getSettings(),
  ]);

  return (
    <>
      <PageHero title={tc.rich("title", { m: mark })} subtitle={t("subtitle")} crumbs={[{ label: tn("home"), href: "/" }, { label: tn("contact") }]} />

      {/* Accès direct WhatsApp (canal principal du client) */}
      <div className="bg-ink pt-2">
        <Reveal className="container-site flex justify-center">
          <a
            href={whatsappLink(settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 rounded-2xl bg-whatsapp px-8 py-4 font-semibold text-white shadow-[0_15px_35px_-12px_rgb(14_122_95/0.8)] transition hover:-translate-y-1"
          >
            <MessageCircle className="size-5" /> {t("whatsapp")}
          </a>
        </Reveal>
      </div>

      <ContactSection withTitle={false} />
    </>
  );
}
