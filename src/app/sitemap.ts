import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getRealisations, getServices } from "@/lib/data";
import { SITE_URL, localizedPath } from "@/lib/seo";

// Régénéré toutes les heures (nouveaux services / réalisations ajoutés depuis le dashboard)
export const revalidate = 3600;

const STATIC_PAGES = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" },
  { path: "/tarifs", priority: 0.9, changeFrequency: "monthly" },
  { path: "/societe-hong-kong", priority: 0.9, changeFrequency: "monthly" },
  { path: "/realisations", priority: 0.8, changeFrequency: "weekly" },
  { path: "/devis", priority: 0.9, changeFrequency: "yearly" },
  { path: "/a-propos", priority: 0.7, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
  { path: "/mentions-legales", priority: 0.2, changeFrequency: "yearly" },
  { path: "/confidentialite", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cookies", priority: 0.2, changeFrequency: "yearly" },
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, realisations] = await Promise.all([getServices(), getRealisations()]);

  const pages: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; lastModified?: Date }[] = [
    ...STATIC_PAGES,
    ...services.filter((s) => s.hasPage).map((s) => ({ path: `/services/${s.slug}`, priority: 0.8, changeFrequency: "monthly" as const, lastModified: s.updatedAt })),
    ...realisations.map((r) => ({ path: `/realisations/${r.slug}`, priority: 0.6, changeFrequency: "monthly" as const, lastModified: r.updatedAt })),
  ];

  // Une entrée par langue, avec les versions alternatives (hreflang)
  return pages.flatMap((p) =>
    routing.locales.map((locale) => ({
      url: `${SITE_URL}${localizedPath(locale, p.path)}`,
      lastModified: p.lastModified && p.lastModified.getTime() > 0 ? p.lastModified : new Date(),
      changeFrequency: p.changeFrequency,
      priority: p.priority,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}${localizedPath(l, p.path)}`])),
      },
    })),
  );
}
