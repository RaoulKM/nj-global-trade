import { HK_PAGE } from "@/content/hong-kong";

/** Services qui renvoient vers une page dédiée hors /services/[slug] */
const SERVICE_LINKS: Record<string, string> = {
  implantation: HK_PAGE,
};

/** Lien d'un service : page dédiée, page détail, sinon formulaire de devis pré-rempli */
export function serviceHref(s: { slug: string; hasPage: boolean }) {
  return SERVICE_LINKS[s.slug] ?? (s.hasPage ? `/services/${s.slug}` : `/devis?service=${s.slug}`);
}
