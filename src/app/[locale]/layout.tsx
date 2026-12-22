import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Big_Shoulders_Stencil, Kaushan_Script, Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { MotionProvider } from "@/components/motion";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { getSettings } from "@/lib/data";
import { BrushSprite } from "@/components/ui/Chinese";
import { JS_FLAG_SCRIPT, REVEAL_SCRIPT } from "@/lib/reveal-script";
import { SITE_URL } from "@/lib/seo";
import "../globals.css";

// Texte courant : moderne, très lisible
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});
// Titres : signalétique industrielle (transport)
const shoulders = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-shoulders",
  display: "swap",
  // Next ne connaît pas les métriques de cette police : pas de police de secours ajustée (évite l'avertissement au build)
  adjustFontFallback: false,
});
// Marquages de conteneur (pochoir) — non bloquant
const stencil = Big_Shoulders_Stencil({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-stencil-face",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

// Signature calligraphiée (pied de page) — non bloquant
const callig = Kaushan_Script({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-callig",
  display: "swap",
  preload: false,
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: "NJ Global Trade",
    formatDetection: { telephone: false, email: false, address: false },
    title: { default: t("title"), template: `%s | NJ Global Trade` },
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      siteName: "NJ Global Trade",
      locale: locale === "fr" ? "fr_FR" : "en_US",
      type: "website",
      images: [{ url: `/og/og-${locale}.png`, width: 1200, height: 630, alt: t("title") }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: [`/og/og-${locale}.png`],
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [settings, t, messages] = await Promise.all([getSettings(), getTranslations("Nav"), getMessages()]);
  // Seuls les textes utilisés par les composants interactifs sont envoyés au navigateur
  const CLIENT_NAMESPACES = ["Nav", "Process", "Realisations", "Faq", "Contact", "Devis", "Validation", "Footer", "Social", "Cookies"] as const;
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]));

  return (
    // suppressHydrationWarning : la classe "js" est ajoutée avant React (script ci-dessous)
    <html lang={locale} className={`${manrope.variable} ${shoulders.variable} ${stencil.variable} ${callig.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG_SCRIPT }} />
      </head>
      <body>
        <BrushSprite />
        <a
          href="#contenu"
          className="sr-only z-[100] rounded-lg bg-brand-500 px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t("skip")}
        </a>
        <NextIntlClientProvider messages={clientMessages}>
          <MotionProvider>
            <Header whatsapp={settings.whatsapp} />
            <main id="contenu" className="overflow-x-clip">
              {children}
            </main>
            <Footer />
            <WhatsAppButton number={settings.whatsapp} />
            <CookieConsent />
          </MotionProvider>
        </NextIntlClientProvider>
        <script dangerouslySetInnerHTML={{ __html: REVEAL_SCRIPT }} />
      </body>
    </html>
  );
}
