/**
 * Rubriques de la page /tarifs (grille v6, section 2).
 * L'ordre ici est l'ordre d'affichage sur la page. Une rubrique sans formule publiée n'est pas affichée.
 * Une formule sans rubrique (ou avec une rubrique inconnue) est rangée dans « Autres formules ».
 */
export const OFFER_CATEGORIES = [
  {
    key: "conseils",
    titleFr: "Conseils",
    titleEn: "Advice",
    introFr: "Pour cadrer votre projet, trouver les bons fournisseurs et préparer votre voyage.",
    introEn: "To frame your project, find the right suppliers and prepare your trip.",
  },
  {
    key: "sourcing",
    titleFr: "Sourcing",
    titleEn: "Sourcing",
    introFr: "Nous trouvons, vérifions et achetons pour vous en Chine, à distance ou à vos côtés.",
    introEn: "We find, check and buy for you in China, remotely or by your side.",
  },
  {
    key: "logistique",
    titleFr: "Logistique",
    titleEn: "Logistics",
    introFr: "De l'usine jusqu'à votre porte, en Afrique, en Europe ou au Canada.",
    introEn: "From the factory to your door, in Africa, Europe or Canada.",
  },
  {
    key: "asie",
    titleFr: "S'implanter en Asie",
    titleEn: "Set up in Asia",
    introFr: "Créer votre société en Chine ou à Hong Kong, avec un cabinet partenaire et un suivi en français.",
    introEn: "Set up your company in China or Hong Kong, with a partner firm and support in French.",
  },
  {
    key: "ecommerce",
    titleFr: "E-commerce",
    titleEn: "E-commerce",
    introFr: "Lancer ou faire grandir votre boutique en ligne avec un bon produit.",
    introEn: "Launch or grow your online store with the right product.",
  },
] as const;

export type OfferCategoryKey = (typeof OFFER_CATEGORIES)[number]["key"];

export const OTHER_CATEGORY = {
  key: "autres",
  titleFr: "Autres formules",
  titleEn: "Other plans",
  introFr: "",
  introEn: "",
} as const;

/** Nombre de formules affichées sur l'accueil */
export const HOME_OFFERS_MAX = 3;

/** Range les formules par rubrique, dans l'ordre des rubriques puis de leur position */
export function groupOffers<T extends { category: string }>(offers: T[]) {
  const known = new Set<string>(OFFER_CATEGORIES.map((c) => c.key));
  const groups = OFFER_CATEGORIES.map((c) => ({ ...c, offers: offers.filter((o) => o.category === c.key) }));
  const others = offers.filter((o) => !known.has(o.category));
  return [...groups, { ...OTHER_CATEGORY, offers: others }].filter((g) => g.offers.length > 0);
}

/** Formules de l'accueil : celles cochées « Afficher sur l'accueil », sinon les premières */
export function homeOffers<T extends { showOnHome: boolean }>(offers: T[]) {
  const picked = offers.filter((o) => o.showOnHome);
  return (picked.length ? picked : offers).slice(0, HOME_OFFERS_MAX);
}
