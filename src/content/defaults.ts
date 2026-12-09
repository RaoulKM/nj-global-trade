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
    // Carte spéciale dans la grille (2 colonnes, Hong Kong + Chine) ; lien vers /societe-hong-kong
    slug: "implantation",
    icon: "building",
    status: "ACTIVE",
    hasPage: false,
    titleFr: "Implantation en Asie",
    titleEn: "Set up in Asia",
    shortFr: "Votre société à Hong Kong ou en Chine, montée pour vous et suivie en français.",
    shortEn: "Your company in Hong Kong or China, set up for you and handled in French.",
    image: null,
    contentFr: "",
    contentEn: "",
    order: 4,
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
    order: 5,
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
    order: 6,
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

/* -------------------------------------------------------------
 * Formules & tarifs — grille v6 (8 décembre 2026)
 * Prix en FCFA, équivalents en € et CA$ fixés à la main (pas de conversion automatique).
 * category : rubrique de la page Tarifs (voir src/lib/offer-categories.ts)
 * showOnHome : affichée sur l'accueil (3 maximum), les autres sur /tarifs
 * Modifiables ensuite depuis le dashboard.
 * ------------------------------------------------------------- */
export const defaultOffers: Array<{
  slug: string;
  category: string;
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
  showOnHome: boolean;
  order: number;
}> = [
  {
    slug: "consultation",
    category: "conseils",
    icon: "messages-square",
    titleFr: "Consultation",
    titleEn: "Consultation",
    descFr: "Un appel de 45 minutes avec un expert basé en Chine pour cadrer votre projet.",
    descEn: "A 45-minute call with a China-based expert to frame your project.",
    featuresFr: [
      "Appel de 45 minutes, en visio ou sur WhatsApp, avec un expert basé en Chine",
      "Étude de votre projet : produits, villes, marchés ou usines, période",
      "Un ordre de grandeur des coûts",
      "Un résumé écrit de nos recommandations",
      "Déduite du Pack Premium, du Pack Installation Chine ou du Pack Société Hong Kong si vous signez sous 15 jours",
    ],
    featuresEn: [
      "45-minute video or WhatsApp call with an expert based in China",
      "Review of your project: products, cities, markets or factories, timing",
      "A ballpark estimate of the costs",
      "A written summary of our recommendations",
      "Deducted from the Premium Pack, China Settlement Pack or Hong Kong Company Pack if you sign within 15 days",
    ],
    priceFr: "35 000 FCFA",
    priceEn: "35,000 FCFA",
    priceNoteFr: "≈ 95 € · 139 CA$",
    priceNoteEn: "≈ €95 · CA$139",
    durationFr: "45 minutes",
    durationEn: "45 minutes",
    badgeFr: "Pour démarrer",
    badgeEn: "Start here",
    highlighted: false,
    showOnHome: true,
    order: 1,
  },
  {
    slug: "pack-premium",
    category: "conseils",
    icon: "crown",
    titleFr: "Pack Premium",
    titleEn: "Premium Pack",
    descFr: "Les bons fournisseurs, leurs contacts et un mois de suivi pour lancer vos achats.",
    descEn: "The right suppliers, their contacts and one month of follow-up to start buying.",
    featuresFr: [
      "Consultation de 45 minutes",
      "Livret PDF de votre secteur",
      "5 à 10 fournisseurs sélectionnés avec leurs contacts",
      "Chaque fournisseur porte un statut : testé, visité ou recommandé",
      "Un mois de suivi sur WhatsApp : réponses le lundi, le mercredi et le vendredi",
      "Couvre un secteur d'activité",
    ],
    featuresEn: [
      "45-minute consultation",
      "PDF guide to your sector",
      "5 to 10 selected suppliers with their contacts",
      "Each supplier is marked tested, visited or recommended",
      "One month of WhatsApp follow-up: answers on Monday, Wednesday and Friday",
      "Covers one business sector",
    ],
    priceFr: "150 000 FCFA",
    priceEn: "150,000 FCFA",
    priceNoteFr: "≈ 290 € · 425 CA$",
    priceNoteEn: "≈ €290 · CA$425",
    durationFr: "1 mois de suivi",
    durationEn: "1 month of follow-up",
    badgeFr: "Le plus complet",
    badgeEn: "Most complete",
    highlighted: true,
    showOnHome: true,
    order: 2,
  },
  {
    slug: "etude-projet-equipement",
    category: "conseils",
    icon: "factory",
    titleFr: "Étude de projet d'équipement",
    titleEn: "Equipment project study",
    descFr: "Pour équiper une unité de production, un atelier, un chantier ou un laboratoire, au pays ou ailleurs.",
    descEn: "To equip a production unit, workshop, building site or laboratory, back home or elsewhere.",
    featuresFr: [
      "Analyse de votre besoin : capacité, énergie disponible, surface, budget",
      "3 devis de fabricants comparés",
      "Budget complet estimé : machines, transport, dédouanement estimé, installation",
      "Restitution d'une heure en visio",
      "Déduite de la commission si vous commandez avec nous sous 60 jours",
    ],
    featuresEn: [
      "Analysis of your needs: capacity, available power, floor space, budget",
      "3 manufacturer quotes compared",
      "Full estimated budget: machines, shipping, estimated customs clearance, installation",
      "One-hour video debrief",
      "Deducted from the commission if you order with us within 60 days",
    ],
    priceFr: "250 000 FCFA",
    priceEn: "250,000 FCFA",
    priceNoteFr: "≈ 390 € · 570 CA$",
    priceNoteEn: "≈ €390 · CA$570",
    durationFr: null,
    durationEn: null,
    badgeFr: "Diaspora",
    badgeEn: "Diaspora",
    highlighted: false,
    showOnHome: false,
    order: 3,
  },
  {
    slug: "visa-affaires",
    category: "conseils",
    icon: "stamp",
    titleFr: "Visa d'affaires",
    titleEn: "Business visa",
    descFr: "Nous montons votre dossier de visa pour la Chine, de la lettre d'invitation au rendez-vous.",
    descEn: "We prepare your China visa application, from the invitation letter to the appointment.",
    featuresFr: [
      "Accompagnement pendant toute la procédure",
      "Lettre d'invitation et montage complet du dossier",
      "Prise de rendez-vous au centre de visa",
      "Lettre d'invitation seule : 150 000 FCFA (150 € · 220 CA$)",
      "Paiement : 50 % à l'ouverture du dossier, 50 % avant le dépôt",
      "Non compris : frais de visa payés au centre de visa, billet d'avion et séjour",
      "La décision appartient à l'ambassade : nous montons un dossier complet, sans pouvoir garantir le visa",
    ],
    featuresEn: [
      "Support throughout the whole procedure",
      "Invitation letter and complete application file",
      "Appointment booking at the visa centre",
      "Invitation letter only: 150,000 FCFA (€150 · CA$220)",
      "Payment: 50% when we open the file, 50% before submission",
      "Not included: visa fees paid to the visa centre, flights and stay",
      "The embassy makes the decision: we prepare a complete file but cannot guarantee the visa",
    ],
    priceFr: "300 000 FCFA",
    priceEn: "300,000 FCFA",
    priceNoteFr: "≈ 290 € · 425 CA$",
    priceNoteEn: "≈ €290 · CA$425",
    durationFr: null,
    durationEn: null,
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: false,
    order: 4,
  },
  {
    slug: "recherche-produits",
    category: "sourcing",
    icon: "search",
    titleFr: "Recherche de produits",
    titleEn: "Product research",
    descFr: "Des prix d'usine et des photos pour 5 produits, sans vous déplacer.",
    descEn: "Factory prices and photos for 5 products, without travelling.",
    featuresFr: [
      "Jusqu'à 5 produits d'un même secteur",
      "2 à 3 offres d'usines comparées par produit : prix usine, quantité minimum, photos, délai de production",
      "Idéal avant un voyage, ou pour acheter à distance",
      "Les contacts des fournisseurs ne sont pas inclus",
      "Déduite de la commission si vous achetez avec nous sous 30 jours",
    ],
    featuresEn: [
      "Up to 5 products from the same sector",
      "2 to 3 factory offers compared per product: factory price, minimum order, photos, production time",
      "Ideal before a trip, or to buy remotely",
      "Supplier contacts are not included",
      "Deducted from the commission if you buy with us within 30 days",
    ],
    priceFr: "50 000 FCFA",
    priceEn: "50,000 FCFA",
    priceNoteFr: "≈ 120 € · 175 CA$",
    priceNoteEn: "≈ €120 · CA$175",
    durationFr: null,
    durationEn: null,
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: false,
    order: 5,
  },
  {
    slug: "audit-fournisseur",
    category: "sourcing",
    icon: "shield-check",
    titleFr: "Audit fournisseur",
    titleEn: "Supplier audit",
    descFr: "Une journée dans l'usine pour vérifier votre fournisseur avant de payer.",
    descEn: "A day at the factory to check your supplier before you pay.",
    featuresFr: [
      "Une journée sur place dans l'usine",
      "Contrôle de la licence, de la capacité de production, de la ligne de fabrication et des échantillons",
      "Rapport avec photos et vidéos sous 3 jours ouvrés",
      "Une équipe francophone",
      "Déplacement inclus autour de Guangzhou et de Zhenjiang ; plus loin, billets de train ou d'avion en plus",
    ],
    featuresEn: [
      "One full day on site at the factory",
      "Check of the licence, production capacity, production line and samples",
      "Report with photos and videos within 3 working days",
      "A French-speaking team",
      "Travel included around Guangzhou and Zhenjiang; further away, train or plane tickets are extra",
    ],
    priceFr: "120 000 FCFA",
    priceEn: "120,000 FCFA",
    priceNoteFr: "≈ 220 € · 320 CA$",
    priceNoteEn: "≈ €220 · CA$320",
    durationFr: "1 jour en usine",
    durationEn: "1 day at the factory",
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: false,
    order: 6,
  },
  {
    slug: "achat-cle-en-main",
    category: "sourcing",
    icon: "shopping-cart",
    titleFr: "Achat et expédition clé en main",
    titleEn: "Turnkey buying & shipping",
    descFr: "Nous négocions, commandons, contrôlons et expédions pour vous.",
    descEn: "We negotiate, order, inspect and ship for you.",
    featuresFr: [
      "Commission par tranches : 10 % jusqu'à 2 M FCFA, 8 % jusqu'à 5 M, 6 % jusqu'à 10 M, 5 % au-delà",
      "Exemple : 3 000 000 FCFA d'achats = 280 000 FCFA de commission (9,3 %)",
      "Négociation, commande et factures des fournisseurs transmises",
      "Contrôle qualité avant expédition : photos, vidéo, comptage, vérification de la commande",
      "Regroupement des colis et remise au groupage ou à votre transitaire",
      "Europe et Canada : normes de votre pays vérifiées avec l'usine (marquage CE, exigences canadiennes)",
      "Achat minimum : 500 000 FCFA (750 € · 1 100 CA$). Transport et douane en plus, sauf avec notre groupage",
    ],
    featuresEn: [
      "Tiered commission: 10% up to 2M FCFA, 8% up to 5M, 6% up to 10M, 5% above",
      "Example: 3,000,000 FCFA of purchases = 280,000 FCFA commission (9.3%)",
      "Negotiation, ordering, supplier invoices passed on to you",
      "Pre-shipment quality control: photos, video, counting, check against your order",
      "Parcels consolidated and handed to our groupage service or your forwarder",
      "Europe and Canada: your country's standards checked with the factory (CE marking, Canadian rules)",
      "Minimum purchase: 500,000 FCFA (€750 · CA$1,100). Shipping and customs extra, except with our groupage",
    ],
    priceFr: "5 à 10 %",
    priceEn: "5 to 10%",
    priceNoteFr: "dégressif · min. 50 000 FCFA (80 € · 115 CA$)",
    priceNoteEn: "tiered · min. 50,000 FCFA (€80 · CA$115)",
    durationFr: null,
    durationEn: null,
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: true,
    order: 7,
  },
  {
    slug: "accompagnement-sur-place",
    category: "sourcing",
    icon: "compass",
    titleFr: "Accompagnement sur place en Chine",
    titleEn: "On-site support in China",
    descFr: "Un accompagnateur francophone à vos côtés dans les marchés et les usines.",
    descEn: "A French-speaking guide by your side in markets and factories.",
    featuresFr: [
      "Tout compris (logement, repas et déplacements de l'accompagnateur à notre charge) : 240 $ / jour de 2 à 4 jours, 200 $ de 5 à 9, 185 $ de 10 à 14",
      "Frais à votre charge (vous payez logement, repas et déplacements de l'accompagnateur) : 150 $ / jour, 125 $, puis 115 $",
      "Minimum 2 jours ; au-delà de 14 jours, sur devis",
      "Billets de train ou d'avion entre deux villes en plus",
      "Acompte de 50 % à la réservation",
    ],
    featuresEn: [
      "All inclusive (guide's lodging, meals and local travel paid by us): $240/day for 2-4 days, $200 for 5-9, $185 for 10-14",
      "Expenses paid by you (guide's lodging, meals and local travel): $150/day, $125, then $115",
      "Minimum 2 days; over 14 days, on quote",
      "Train or plane tickets between cities are extra",
      "50% deposit when you book",
    ],
    priceFr: "dès 115 $",
    priceEn: "from $115",
    priceNoteFr: "par jour, selon la formule et la durée",
    priceNoteEn: "per day, depending on plan and length",
    durationFr: "2 à 14 jours",
    durationEn: "2 to 14 days",
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: false,
    order: 8,
  },
  {
    slug: "immersion-chine",
    category: "sourcing",
    icon: "plane",
    titleFr: "Immersion Chine",
    titleEn: "China immersion",
    descFr: "7 jours sur place pour voir les marchés, les usines et, selon la période, la Foire de Canton.",
    descEn: "7 days on site to see markets, factories and, depending on the season, the Canton Fair.",
    featuresFr: [
      "7 jours d'accompagnement tout compris : marchés, usines et, selon la période, Foire de Canton",
      "Hôtel 4 étoiles, 6 nuits en chambre individuelle",
      "Transferts aéroport et déplacements sur place",
      "Consultation de préparation et liste de produits cibles",
      "Lettre d'invitation incluse si votre passeport demande un visa",
      "Non inclus : vol international, train ou avion entre deux villes, repas, frais de visa de l'ambassade",
    ],
    featuresEn: [
      "7 days of all-inclusive support: markets, factories and, depending on the season, the Canton Fair",
      "4-star hotel, 6 nights in a single room",
      "Airport transfers and local travel",
      "Preparation consultation and target product list",
      "Invitation letter included if your passport requires a visa",
      "Not included: international flight, train or plane between cities, meals, embassy visa fees",
    ],
    priceFr: "1 650 000 FCFA",
    priceEn: "1,650,000 FCFA",
    priceNoteFr: "≈ 2 500 € · 3 650 CA$ · sans le vol",
    priceNoteEn: "≈ €2,500 · CA$3,650 · flight not included",
    durationFr: "7 jours",
    durationEn: "7 days",
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: false,
    order: 9,
  },
  {
    slug: "groupage-expedition",
    category: "logistique",
    icon: "ship",
    titleFr: "Groupage et expédition",
    titleEn: "Groupage & shipping",
    descFr: "Vos marchandises partagent un conteneur et arrivent chez vous, dédouanement compris.",
    descEn: "Your goods share a container and are delivered to you, customs clearance included.",
    featuresFr: [
      "Douala (Cameroun) : env. 350 000 FCFA / CBM",
      "Libreville (Gabon) : env. 300 000 FCFA / CBM",
      "Abidjan (Côte d'Ivoire) : env. 320 000 FCFA / CBM",
      "Transport, dédouanement et livraison compris",
      "Autres pays d'Afrique : sur devis",
      "Europe et Canada : sur devis, en maritime groupé ou en aérien",
      "Tarifs indicatifs : devis final selon la nature et le volume de la marchandise",
    ],
    featuresEn: [
      "Douala (Cameroon): approx. 350,000 FCFA / CBM",
      "Libreville (Gabon): approx. 300,000 FCFA / CBM",
      "Abidjan (Côte d'Ivoire): approx. 320,000 FCFA / CBM",
      "Shipping, customs clearance and delivery included",
      "Other African countries: on quote",
      "Europe and Canada: on quote, by consolidated sea freight or air",
      "Indicative prices: final quote depends on the type and volume of goods",
    ],
    priceFr: "dès 300 000 FCFA",
    priceEn: "from 300,000 FCFA",
    priceNoteFr: "par CBM, livré et dédouané",
    priceNoteEn: "per CBM, delivered and cleared",
    durationFr: null,
    durationEn: null,
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: false,
    order: 10,
  },
  {
    slug: "pack-installation-chine",
    category: "asie",
    icon: "building",
    titleFr: "Pack Installation Chine",
    titleEn: "China Settlement Pack",
    descFr: "Votre société en Chine, votre permis de travail et votre permis de résidence, suivis en français.",
    descEn: "Your company in China, your work permit and your residence permit, handled in French.",
    featuresFr: [
      "Création de votre société à capitaux 100 % étrangers (WFOE), de commerce ou de services",
      "Permis de travail et permis de résidence",
      "Villes : Guangzhou, Shenzhen, Foshan, Yiwu, Haikou (Hainan)",
      "Étude de faisabilité, documents préparés, interface en français avec le cabinet et les administrations",
      "Aide à l'ouverture du compte bancaire et accueil en Chine",
      "Honoraires NJ : 450 000 FCFA (690 € · 990 CA$) + frais du cabinet partenaire au prix réel",
      "Non compris : frais de visa, traductions et légalisations, visite médicale, capital social, billets et séjour",
      "Permis accordés par les autorités chinoises : nous vérifions votre éligibilité, sans pouvoir garantir leur décision",
    ],
    featuresEn: [
      "Set-up of your wholly foreign-owned company (WFOE), for trading or services",
      "Work permit and residence permit",
      "Cities: Guangzhou, Shenzhen, Foshan, Yiwu, Haikou (Hainan)",
      "Feasibility study, documents prepared, French-speaking link with the firm and the authorities",
      "Help opening the bank account and welcome in China",
      "NJ fees: 450,000 FCFA (€690 · CA$990) + partner firm's fees at actual cost",
      "Not included: visa fees, translations and legalisations, medical check, share capital, flights and stay",
      "Permits are granted by the Chinese authorities: we check your eligibility but cannot guarantee their decision",
    ],
    priceFr: "dès 2 285 000 FCFA",
    priceEn: "from 2,285,000 FCFA",
    priceNoteFr: "≈ 3 480 € · 5 080 CA$ à Guangzhou, honoraires compris",
    priceNoteEn: "≈ €3,480 · CA$5,080 in Guangzhou, fees included",
    durationFr: "20 à 40 jours ouvrés",
    durationEn: "20 to 40 working days",
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: false,
    order: 11,
  },
  {
    slug: "pack-societe-hong-kong",
    category: "asie",
    icon: "landmark",
    titleFr: "Pack Société Hong Kong",
    titleEn: "Hong Kong Company Pack",
    descFr: "Une société internationale créée à distance, avec un compte multidevises, pour acheter en Chine et facturer partout.",
    descEn: "An international company set up remotely, with a multi-currency account, to buy in China and invoice anywhere.",
    featuresFr: [
      "Création de la société, frais de l'État inclus : statuts, certificats, cachets",
      "Secrétariat de société et adresse à Hong Kong inclus la 1re année",
      "Compte professionnel multidevises : Airwallex, XTransfer ou banque selon votre éligibilité",
      "Tout à distance, en français ; jusqu'à 2 dirigeants ou actionnaires inclus",
      "Dès la 2e année : maintenance tout compris (comptabilité, audit, impôts, adresse) dès 568 000 FCFA (865 €) par an",
      "Ne donne ni visa ni permis de séjour : pour vivre en Chine, voir le Pack Installation Chine",
      "Création soumise au registre de Hong Kong ; l'ouverture du compte est décidée par l'établissement",
    ],
    featuresEn: [
      "Company set-up, government fees included: articles, certificates, company chops",
      "Company secretary and Hong Kong address included for the first year",
      "Multi-currency business account: Airwallex, XTransfer or a bank depending on your eligibility",
      "Fully remote, in French; up to 2 directors or shareholders included",
      "From year 2: all-inclusive maintenance (accounting, audit, tax, address) from 568,000 FCFA (€865) a year",
      "Does not give a visa or residence permit: to live in China, see the China Settlement Pack",
      "Subject to the Hong Kong Companies Registry; the account is approved by the institution",
    ],
    priceFr: "dès 923 000 FCFA",
    priceEn: "from 923,000 FCFA",
    priceNoteFr: "≈ 1 405 € · 2 050 CA$, honoraires compris",
    priceNoteEn: "≈ €1,405 · CA$2,050, fees included",
    durationFr: "3 à 5 jours ouvrés",
    durationEn: "3 to 5 working days",
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: false,
    order: 12,
  },
  {
    slug: "accompagnement-ecommerce",
    category: "ecommerce",
    icon: "shopping-bag",
    titleFr: "Accompagnement e-commerce",
    titleEn: "E-commerce coaching",
    descFr: "Un suivi individuel en direct pour lancer ou faire grandir votre boutique en ligne.",
    descEn: "One-to-one live coaching to launch or grow your online store.",
    featuresFr: [
      "Séances live avec un expert, en individuel",
      "Choix d'un produit gagnant et sourcing en Chine",
      "Création de la boutique Shopify",
      "Publicités Facebook, Instagram et TikTok",
      "Lancement et optimisation",
      "Programme et nombre de séances adaptés à votre niveau : débutant, déjà lancé ou en croissance",
    ],
    featuresEn: [
      "One-to-one live sessions with an expert",
      "Picking a winning product and sourcing it in China",
      "Building your Shopify store",
      "Facebook, Instagram and TikTok ads",
      "Launch and optimisation",
      "Programme and number of sessions adapted to your level: beginner, launched or growing",
    ],
    priceFr: "Sur devis",
    priceEn: "On quote",
    priceNoteFr: "après un diagnostic de 45 minutes",
    priceNoteEn: "after a 45-minute diagnosis",
    durationFr: null,
    durationEn: null,
    badgeFr: null,
    badgeEn: null,
    highlighted: false,
    showOnHome: false,
    order: 13,
  },
];
