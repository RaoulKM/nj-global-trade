/**
 * Contenu par défaut du site (maquette Figma + cahier des charges).
 *
 * Utilisé à 2 endroits :
 *  1. prisma/seed.ts  → remplit la base au premier lancement
 *  2. src/lib/data.ts → contenu de secours si la base est injoignable
 *
 * Une fois le site en ligne, tout se modifie depuis le dashboard.
 */
import type { ServiceStatus } from "@prisma/client";

export const defaultSettings = {
  id: "default",
  siteName: "NJ Global Trade",
  email: "support@njglobaltrade.com",
  phone: "+86 186 5289 0423",
  whatsapp: "8615751409020",
  hoursFr: "Équipe disponible 24h/24, 7j/7",
  hoursEn: "Team available 24/7",
  facebook: null as string | null,
  instagram: null as string | null,
  linkedin: null as string | null,
  tiktok: null as string | null,
  youtube: null as string | null,
  // ⚠ À vérifier : numéro chinois du cahier des charges, utilisé ici comme identifiant WeChat
  wechat: "+86 157 5140 9020" as string | null,
  wechatQr: null as string | null,
  notifyEmail: "support@njglobaltrade.com",
};

export const defaultOffices: Array<{
  city: string;
  country: string;
  countryEn: string;
  address: string;
  phone: string | null;
  whatsapp: string | null;
  timezone: string | null;
  latitude: number | null;
  longitude: number | null;
  isMain: boolean;
  order: number;
}> = [
  {
    city: "Guangzhou",
    country: "Chine",
    countryEn: "China",
    address:
      "District de Yuexiu, Sous-district de Kuangquan, Sanyuanli Avenue 499–523, Wufu Clothing City, 3e étage, Zone A, n°33",
    phone: "+86 186 5289 0423",
    whatsapp: "+86 157 5140 9020",
    timezone: "Asia/Shanghai",
    latitude: 23.1585,
    longitude: 113.2595,
    isMain: true,
    order: 1,
  },
  {
    city: "Zhenjiang",
    country: "Chine",
    countryEn: "China",
    address:
      "District de Dantu, rue Huashan 168, Résidence Fengshang, Bâtiment 20, Appartement 1103",
    phone: null,
    whatsapp: null,
    timezone: "Asia/Shanghai",
    latitude: 32.1806,
    longitude: 119.4598,
    isMain: false,
    order: 2,
  },
  {
    city: "Douala",
    country: "Cameroun",
    countryEn: "Cameroon",
    address: "Mboppi, après Ecobank & CBC Bank, Immeuble Jadever (RT-Services)",
    phone: "+237 699 145 874",
    whatsapp: "+237 699 145 874",
    timezone: "Africa/Douala",
    latitude: 4.0536,
    longitude: 9.7072,
    isMain: false,
    order: 3,
  },
];

/**
 * Zones de livraison du globe 3D (modifiables dans le dashboard).
 * Le hub est le point de départ de toutes les routes.
 */
export const defaultDeliveryZones = [
  { countryFr: "Chine", countryEn: "China", code: "CN", city: "Guangzhou", latitude: 23.13, longitude: 113.26, isHub: true, order: 0 },
  { countryFr: "Cameroun", countryEn: "Cameroon", code: "CM", city: "Douala", latitude: 4.05, longitude: 9.7, isHub: false, order: 1 },
  { countryFr: "Gabon", countryEn: "Gabon", code: "GA", city: "Libreville", latitude: 0.39, longitude: 9.45, isHub: false, order: 2 },
  { countryFr: "Côte d'Ivoire", countryEn: "Côte d'Ivoire", code: "CI", city: "Abidjan", latitude: 5.35, longitude: -4.01, isHub: false, order: 3 },
  { countryFr: "Sénégal", countryEn: "Senegal", code: "SN", city: "Dakar", latitude: 14.69, longitude: -17.44, isHub: false, order: 4 },
  { countryFr: "Mali", countryEn: "Mali", code: "ML", city: "Bamako", latitude: 12.64, longitude: -8.0, isHub: false, order: 5 },
  { countryFr: "Guinée Conakry", countryEn: "Guinea", code: "GN", city: "Conakry", latitude: 9.64, longitude: -13.58, isHub: false, order: 6 },
  { countryFr: "Burkina Faso", countryEn: "Burkina Faso", code: "BF", city: "Ouagadougou", latitude: 12.37, longitude: -1.52, isHub: false, order: 7 },
  { countryFr: "Bénin", countryEn: "Benin", code: "BJ", city: "Cotonou", latitude: 6.37, longitude: 2.39, isHub: false, order: 8 },
  { countryFr: "Belgique", countryEn: "Belgium", code: "BE", city: "Bruxelles", latitude: 50.85, longitude: 4.35, isHub: false, order: 9 },
  { countryFr: "France", countryEn: "France", code: "FR", city: "Paris", latitude: 48.86, longitude: 2.35, isHub: false, order: 10 },
  { countryFr: "Allemagne", countryEn: "Germany", code: "DE", city: "Berlin", latitude: 52.52, longitude: 13.4, isHub: false, order: 11 },
  { countryFr: "Suisse", countryEn: "Switzerland", code: "CH", city: "Genève", latitude: 46.2, longitude: 6.14, isHub: false, order: 12 },
  { countryFr: "Canada", countryEn: "Canada", code: "CA", city: "Montréal", latitude: 45.5, longitude: -73.57, isHub: false, order: 13 },
  { countryFr: "États-Unis", countryEn: "United States", code: "US", city: "New York", latitude: 40.71, longitude: -74.0, isHub: false, order: 14 },
];

export const defaultServices: Array<{
  slug: string;
  icon: string;
  status: ServiceStatus;
  hasPage: boolean;
  titleFr: string;
  titleEn: string;
  shortFr: string;
  shortEn: string;
  contentFr: string;
  contentEn: string;
  image: string | null;
  order: number;
}> = [
  {
    slug: "sourcing",
    icon: "search-check",
    status: "ACTIVE",
    hasPage: true,
    titleFr: "Sourcing",
    titleEn: "Sourcing",
    shortFr: "Trouver et sécuriser le bon fournisseur en Chine.",
    shortEn: "Find and secure the right supplier in China.",
    image: "/images/equipe-usine.webp",
    contentFr: `## Vous avez un projet, il vous manque le bon fournisseur

Trouver un fournisseur fiable en Chine depuis l'étranger est difficile : intermédiaires, qualité variable, barrière de la langue, risques de paiement.

## Ce que nous faisons pour vous

- Identification et sélection de fournisseurs adaptés à votre besoin
- Vérification des usines et des fournisseurs sur le terrain
- Comparaison des offres et négociation des prix
- Contrôle qualité avant l'expédition
- Véhicules & pièces, machines, produits industriels et biens de consommation

## Vos bénéfices

- Un interlocuteur présent en Chine qui parle votre langue
- Des achats sécurisés et des informations claires à chaque étape
- Un accompagnement de l'idée de projet jusqu'à la livraison`,
    contentEn: `## You have a project, but not the right supplier yet

Finding a reliable supplier in China from abroad is hard: middlemen, inconsistent quality, language barriers and payment risks.

## What we do for you

- Identify and shortlist suppliers that match your needs
- On-site verification of factories and suppliers
- Compare offers and negotiate prices
- Quality control before shipping
- Vehicles & parts, machinery, industrial products and consumer goods

## Your benefits

- A contact person on the ground in China who speaks your language
- Secure purchases and clear information at every step
- Support from the project idea all the way to delivery`,
    order: 1,
  },
  {
    slug: "logistique",
    icon: "ship",
    status: "DEVELOPING",
    hasPage: true,
    titleFr: "Logistique",
    titleEn: "Logistics",
    shortFr: "Organiser l'acheminement de vos marchandises.",
    shortEn: "Organise the shipping of your goods.",
    image: "/images/transport.webp",
    contentFr: `## Faire arriver vos marchandises à bon port

Une fois vos achats sécurisés, il reste à les faire voyager. Nous coordonnons l'expédition avec des partenaires de transport.

## Ce que nous organisons

- Fret maritime et aérien
- Consolidation de marchandises de plusieurs fournisseurs
- Suivi de l'expédition jusqu'à destination`,
    contentEn: `## Getting your goods safely to their destination

Once your purchases are secured, they still need to travel. We coordinate shipping with our transport partners.

## What we organise

- Sea and air freight
- Consolidation of goods from several suppliers
- Shipment tracking up to the destination`,
    order: 2,
  },
  {
    slug: "conseils",
    icon: "lightbulb",
    status: "DEVELOPING",
    hasPage: false,
    titleFr: "Conseils",
    titleEn: "Consulting",
    shortFr: "Structurer vos achats et opérations import-export.",
    shortEn: "Structure your purchasing and import-export operations.",
    image: null,
    contentFr: "",
    contentEn: "",
    order: 3,
  },
  {
    slug: "e-commerce",
    icon: "shopping-bag",
    status: "FUTURE",
    hasPage: false,
    titleFr: "E-Commerce",
    titleEn: "E-Commerce",
    shortFr: "Approvisionner votre boutique ou votre activité.",
    shortEn: "Stock your shop or your business.",
    image: null,
    contentFr: "",
    contentEn: "",
    order: 4,
  },
  {
    slug: "solutions",
    icon: "cpu",
    status: "FUTURE",
    hasPage: false,
    titleFr: "Solutions",
    titleEn: "Solutions",
    shortFr: "Une réponse sur mesure pour vos besoins spécifiques.",
    shortEn: "A tailor-made answer to your specific needs.",
    image: null,
    contentFr: "",
    contentEn: "",
    order: 5,
  },
];

export const defaultProcessSteps = [
  ["Votre besoin", "Your need", "Nous clarifions votre besoin, vos priorités et votre destination.", "We clarify your needs, your priorities and your destination."],
  ["Recherche des fournisseurs", "Supplier search", "Nous identifions et présélectionnons les fournisseurs adaptés à votre projet.", "We identify and shortlist the suppliers that fit your project."],
  ["Comparaison & négociation", "Comparison & negotiation", "Nous comparons les offres et négocions les meilleures conditions pour vous.", "We compare offers and negotiate the best terms for you."],
  ["Achat & consolidation", "Purchase & consolidation", "Nous sécurisons l'achat et regroupons vos marchandises.", "We secure the purchase and consolidate your goods."],
  ["Vérification avant l'expédition", "Pre-shipment inspection", "Nous contrôlons la conformité et la qualité avant le départ.", "We check compliance and quality before departure."],
  ["Expédition", "Shipping", "Vos marchandises partent par voie maritime, aérienne ou terrestre.", "Your goods leave by sea, air or land."],
  ["Livraison", "Delivery", "Vous réceptionnez vos marchandises à destination.", "You receive your goods at their destination."],
].map(([titleFr, titleEn, descriptionFr, descriptionEn], i) => ({
  number: i + 1,
  titleFr,
  titleEn,
  descriptionFr,
  descriptionEn,
}));

export const defaultFaqs = [
  {
    order: 1,
    questionFr: "Quels produits pouvez-vous accompagner ?",
    questionEn: "Which products can you help with?",
    answerFr:
      "Nous accompagnons l'achat de machines, véhicules et pièces détachées, produits industriels et biens de consommation. Décrivez-nous votre besoin : nous vous disons rapidement si nous pouvons le prendre en charge.",
    answerEn:
      "We help with machinery, vehicles and spare parts, industrial products and consumer goods. Tell us what you need and we will quickly let you know whether we can handle it.",
  },
  {
    order: 2,
    questionFr: "Comment démarrer un projet ?",
    questionEn: "How do I start a project?",
    answerFr:
      "Remplissez le formulaire de demande de devis ou écrivez-nous sur WhatsApp. Un conseiller analyse votre besoin et revient vers vous pour en clarifier les détails.",
    answerEn:
      "Fill in the quote request form or message us on WhatsApp. An advisor reviews your request and gets back to you to clarify the details.",
  },
  {
    order: 3,
    questionFr: "Les délais sont-ils garantis ?",
    questionEn: "Are lead times guaranteed?",
    answerFr:
      "Les délais dépendent du fournisseur, du produit et du mode de transport choisi. Nous vous donnons une estimation claire au départ et vous tenons informé à chaque étape.",
    answerEn:
      "Lead times depend on the supplier, the product and the shipping method. We give you a clear estimate upfront and keep you informed at every step.",
  },
];

export const defaultRealisations = [
  {
    slug: "machine-production-chips-douala",
    titleFr: "Machine à production de chips",
    titleEn: "Chips production machine",
    location: "Douala, Cameroun",
    excerptFr: "Sourcing et acheminement d'une ligne de production de chips de banane plantain.",
    excerptEn: "Sourcing and shipping of a plantain chips production line.",
    descriptionFr:
      "Accompagnement d'un client de Douala pour l'achat d'une ligne de production de chips : recherche du fabricant, négociation, vérification avant expédition et livraison.",
    descriptionEn:
      "We supported a client in Douala in purchasing a chips production line: manufacturer search, negotiation, pre-shipment inspection and delivery.",
    coverImage: "/images/machine-chips.webp",
    featured: true,
    order: 1,
    serviceSlug: "sourcing",
  },
];

/**
 * ⚠ EXEMPLES DE DÉMONSTRATION — pour juger la mise en page avec plusieurs projets.
 * Ce ne sont PAS de vrais projets : ils ne sont insérés en base que via
 * `npm run db:seed:demo`, et à supprimer/remplacer depuis le dashboard avant la mise en ligne.
 */
export const demoRealisations = [
  {
    slug: "exemple-rayonnages-entrepot-abidjan",
    titleFr: "Rayonnages et équipements d'entrepôt",
    titleEn: "Warehouse racking and equipment",
    location: "Abidjan, Côte d'Ivoire",
    excerptFr: "Sélection d'un fabricant de rayonnages lourds, contrôle qualité et expédition en conteneur 40'.",
    excerptEn: "Heavy-duty racking manufacturer selection, quality control and 40' container shipping.",
    descriptionFr:
      "Comparaison de plusieurs usines, négociation du prix et des délais, inspection des soudures avant chargement et suivi du conteneur jusqu'au port d'Abidjan.",
    descriptionEn:
      "Comparison of several factories, price and lead-time negotiation, weld inspection before loading and container tracking to the port of Abidjan.",
    coverImage: "/images/entrepot.webp",
    featured: true,
    order: 2,
    serviceSlug: "logistique",
  },
  {
    slug: "exemple-ligne-assemblage-ouagadougou",
    titleFr: "Équipements pour ligne d'assemblage",
    titleEn: "Assembly line equipment",
    location: "Ouagadougou, Burkina Faso",
    excerptFr: "Visite d'usines, vérification des machines et coordination du transport multimodal.",
    excerptEn: "Factory visits, machine inspection and multimodal transport coordination.",
    descriptionFr:
      "Nos équipes ont visité les usines présélectionnées, testé les machines avant expédition puis organisé le transport mer + route jusqu'à Ouagadougou.",
    descriptionEn:
      "Our teams visited the shortlisted factories, tested the machines before shipping and organised sea + road transport to Ouagadougou.",
    coverImage: "/images/usine.webp",
    featured: true,
    order: 3,
    serviceSlug: "sourcing",
  },
  {
    slug: "exemple-stock-boutique-dakar",
    titleFr: "Approvisionnement d'une boutique en ligne",
    titleEn: "Supplying an online store",
    location: "Dakar, Sénégal",
    excerptFr: "Achats groupés auprès de plusieurs fournisseurs, consolidation et suivi jusqu'à la livraison.",
    excerptEn: "Grouped purchases from several suppliers, consolidation and tracking until delivery.",
    descriptionFr:
      "Regroupement des commandes de plusieurs fournisseurs dans notre entrepôt, contrôle des quantités puis expédition consolidée vers Dakar.",
    descriptionEn:
      "Orders from several suppliers grouped in our warehouse, quantity checks, then a consolidated shipment to Dakar.",
    coverImage: "/images/suivi-entrepot.webp",
    featured: true,
    order: 4,
    serviceSlug: "e-commerce",
  },
];

/* ---------------------------------------------------------------
 * Formules & tarifs (modifiables ensuite depuis le dashboard)
 * ------------------------------------------------------------- */
export const defaultOffers: Array<{
  slug: string;
  icon: string;
  titleFr: string;
  titleEn: string;
  descFr: string;
  descEn: string;
  featuresFr: string[];
  featuresEn: string[];
  priceFr: string;
  priceEn: string;
  priceNoteFr: string | null;
  priceNoteEn: string | null;
  durationFr: string | null;
  durationEn: string | null;
  badgeFr: string | null;
  badgeEn: string | null;
  highlighted: boolean;
  order: number;
}> = [
  {
    slug: "consultation-strategique",
    icon: "messages-square",
    titleFr: "Consultation stratégique",
    titleEn: "Strategy consultation",
    descFr: "Un échange avec un expert pour cadrer votre projet d'import avant d'engager le moindre franc.",
    descEn: "A session with an expert to frame your import project before you commit any money.",
    featuresFr: [
      "Étude de votre projet d'importation",
      "Conseils adaptés à votre budget et à votre marché",
      "Repérage des risques (qualité, douane, délais)",
      "Stratégie de sourcing sur mesure",
      "Toutes vos questions, sans limite",
    ],
    featuresEn: [
      "Review of your import project",
      "Advice tailored to your budget and market",
      "Risk spotting (quality, customs, lead times)",
      "Tailor-made sourcing strategy",
      "All your questions answered",
    ],
    priceFr: "30 000 FCFA",
    priceEn: "30,000 FCFA",
    priceNoteFr: "≈ 50 $",
    priceNoteEn: "≈ $50",
    durationFr: "30 minutes",
    durationEn: "30 minutes",
    badgeFr: "Populaire",
    badgeEn: "Popular",
    highlighted: true,
    order: 1,
  },
  {
    slug: "audit-fournisseur",
    icon: "shield-check",
    titleFr: "Audit fournisseur",
    titleEn: "Supplier audit",
    descFr: "Nous allons voir l'usine sur place pour vérifier que votre fournisseur est fiable avant de payer.",
    descEn: "We visit the factory in person to check your supplier is reliable before you pay.",
    featuresFr: [
      "Vérification de l'existence légale de l'entreprise",
      "Visite de l'usine sur place",
      "Contrôle de la capacité de production",
      "Vérification des certifications",
      "Rapport détaillé avec photos",
    ],
    featuresEn: [
      "Company legal existence check",
      "On-site factory visit",
      "Production capacity check",
      "Certification check",
      "Detailed report with photos",
    ],
    priceFr: "30 000 FCFA",
    priceEn: "30,000 FCFA",
    priceNoteFr: "≈ 50 $",
    priceNoteEn: "≈ $50",
    durationFr: "3 à 5 jours",
    durationEn: "3 to 5 days",
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    order: 2,
  },
  {
    slug: "sourcing-accompagnement",
    icon: "search",
    titleFr: "Sourcing & accompagnement",
    titleEn: "Sourcing & support",
    descFr: "Nous trouvons le bon fournisseur, négocions pour vous et suivons votre commande jusqu'à l'expédition.",
    descEn: "We find the right supplier, negotiate for you and follow your order until it ships.",
    featuresFr: [
      "Recherche de fournisseurs qualifiés",
      "Négociation des prix",
      "Suivi de la production",
      "Contrôle qualité avant expédition",
      "Coordination de la logistique",
    ],
    featuresEn: [
      "Search for qualified suppliers",
      "Price negotiation",
      "Production follow-up",
      "Pre-shipment quality control",
      "Logistics coordination",
    ],
    priceFr: "5 à 15 %",
    priceEn: "5 to 15%",
    priceNoteFr: "du montant de la commande",
    priceNoteEn: "of the order amount",
    durationFr: "Selon la commande",
    durationEn: "Depends on the order",
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    order: 3,
  },
  {
    slug: "immersion-chine",
    icon: "plane",
    titleFr: "Immersion Chine",
    titleEn: "China immersion trip",
    descFr: "Un voyage d'affaires organisé de A à Z pour rencontrer vos fournisseurs en Chine.",
    descEn: "A fully organised business trip to meet your suppliers in China.",
    featuresFr: [
      "Billets d'avion aller-retour",
      "Hôtel 4 étoiles",
      "Transport sur place",
      "Visite de la Foire de Canton",
      "Rencontres avec des fournisseurs",
      "Guide francophone à vos côtés",
    ],
    featuresEn: [
      "Return flights",
      "4-star hotel",
      "Local transport",
      "Canton Fair visit",
      "Supplier meetings",
      "French-speaking guide with you",
    ],
    priceFr: "2 500 000 FCFA",
    priceEn: "2,500,000 FCFA",
    priceNoteFr: null,
    priceNoteEn: null,
    durationFr: "7 à 10 jours",
    durationEn: "7 to 10 days",
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    order: 4,
  },
  {
    slug: "accompagnement-complet",
    icon: "crown",
    titleFr: "Accompagnement complet",
    titleEn: "Full support",
    descFr: "On s'occupe de tout, du conseil à la livraison, avec un interlocuteur dédié.",
    descEn: "We handle everything, from advice to delivery, with a dedicated contact person.",
    featuresFr: [
      "Consultation stratégique",
      "Sourcing et audit des fournisseurs",
      "Suivi de la production",
      "Logistique gérée de bout en bout",
      "Interlocuteur dédié, joignable 24h/24",
    ],
    featuresEn: [
      "Strategy consultation",
      "Sourcing and supplier audit",
      "Production follow-up",
      "End-to-end logistics",
      "Dedicated contact, available 24/7",
    ],
    priceFr: "Sur devis",
    priceEn: "On quote",
    priceNoteFr: "selon votre projet",
    priceNoteEn: "based on your project",
    durationFr: null,
    durationEn: null,
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    order: 5,
  },
];
