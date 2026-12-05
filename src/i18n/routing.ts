import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  localePrefix: "as-needed", // /  => FR, /en => EN
  localeDetection: false, // le français reste la langue par défaut, quel que soit le navigateur
  localeCookie: false, // la langue est dans l'URL : aucun cookie nécessaire
});

export type Locale = (typeof routing.locales)[number];
