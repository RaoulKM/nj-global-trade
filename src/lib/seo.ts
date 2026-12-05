import { routing } from "@/i18n/routing";

/** URL publique du site (sans "/" final) — à définir dans le .env de production */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Chemin d'une page dans une langue ("/a-propos" → "/en/a-propos" ; FR sans préfixe) */
export function localizedPath(locale: string, path: string) {
  const p = path === "/" ? "" : path;
  if (locale === routing.defaultLocale) return p || "/";
  return `/${locale}${p}`;
}

/**
 * Balises canonical + hreflang d'une page.
 * Chaque page déclare SA propre URL (sinon Google considère toutes les pages comme des doublons de l'accueil).
 */
export function alternates(locale: string, path: string) {
  return {
    canonical: localizedPath(locale, path),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, localizedPath(l, path)])),
      "x-default": localizedPath(routing.defaultLocale, path),
    },
  };
}
