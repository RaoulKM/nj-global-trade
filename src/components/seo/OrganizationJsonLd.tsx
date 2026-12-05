import { getDeliveryZones, getOffices, getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/seo";

/**
 * Données structurées (schema.org) : aident Google à afficher le nom, le logo,
 * les coordonnées et les réseaux de l'entreprise dans les résultats de recherche.
 */
export async function OrganizationJsonLd({ locale }: { locale: string }) {
  const [settings, offices, zones] = await Promise.all([getSettings(), getOffices(), getDeliveryZones()]);
  const sameAs = [settings.facebook, settings.instagram, settings.linkedin, settings.tiktok, settings.youtube].filter(Boolean);

  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: settings.siteName,
    url: SITE_URL,
    logo: `${SITE_URL}/icons/icon-512.png`,
    email: settings.email,
    telephone: settings.phone,
    ...(sameAs.length ? { sameAs } : {}),
    areaServed: zones.filter((z) => !z.isHub).map((z) => ({ "@type": "Country", name: locale === "en" ? z.countryEn : z.countryFr })),
    address: offices.map((o) => ({
      "@type": "PostalAddress",
      streetAddress: o.address,
      addressLocality: o.city,
      addressCountry: locale === "en" ? o.countryEn : o.country,
    })),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: settings.email,
        telephone: settings.phone,
        availableLanguage: ["French", "English"],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // JSON sérialisé côté serveur ; "<" échappé pour éviter toute injection de balise
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
