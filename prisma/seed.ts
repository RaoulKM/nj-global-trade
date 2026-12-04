/**
 * Seed — remplit la base avec le contenu de la maquette Figma
 * et du cahier des charges.
 * Lancer : npm run db:seed
 *
 * ⚠ Les adresses / numéros viennent du cahier des charges (section 17)
 *   et doivent être vérifiés par le client avant la mise en ligne.
 *   Tout est modifiable ensuite depuis le dashboard.
 */
import { PrismaClient, ServiceStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // ---------- Administrateur ----------
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@njglobaltrade.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMoi123!";

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Administrateur",
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 12),
      role: "ADMIN",
    },
  });

  // ---------- Paramètres du site ----------
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "NJ Global Trade",
      email: "support@njglobaltrade.com",
      phone: "+86 186 5289 0423",
      whatsapp: "8615751409020",
      hoursFr: "Équipe disponible 24h/24, 7j/7",
      hoursEn: "Team available 24/7",
      notifyEmail: process.env.NOTIFY_EMAIL ?? "support@njglobaltrade.com",
    },
  });

  // ---------- Bureaux ----------
  const offices = [
    {
      city: "Guangzhou",
      country: "Chine",
      countryEn: "China",
      address:
        "District de Yuexiu, Sous-district de Kuangquan, Sanyuanli Avenue 499–523, Wufu Clothing City, 3e étage, Zone A, n°33",
      phone: "+86 186 5289 0423",
      whatsapp: "+86 157 5140 9020",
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
      isMain: false,
      order: 3,
    },
  ];
  if ((await prisma.office.count()) === 0) {
    await prisma.office.createMany({ data: offices });
  }

  // ---------- Services (5 pôles) ----------
  const services: Array<{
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
      contentFr: `## Faire arriver vos marchandises à bon port

- Fret maritime et aérien
- Consolidation de marchandises de plusieurs fournisseurs
- Suivi de l'expédition jusqu'à destination`,
      contentEn: `## Getting your goods safely to their destination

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
      contentFr: "",
      contentEn: "",
      order: 5,
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({ where: { slug: s.slug }, update: {}, create: s });
  }

  // ---------- Processus (7 étapes) ----------
  const steps = [
    ["Votre besoin", "Your need", "Nous clarifions votre besoin, vos priorités et votre destination.", "We clarify your needs, your priorities and your destination."],
    ["Recherche des fournisseurs", "Supplier search", "Nous identifions et présélectionnons les fournisseurs adaptés à votre projet.", "We identify and shortlist the suppliers that fit your project."],
    ["Comparaison & négociation", "Comparison & negotiation", "Nous comparons les offres et négocions les meilleures conditions pour vous.", "We compare offers and negotiate the best terms for you."],
    ["Achat & consolidation", "Purchase & consolidation", "Nous sécurisons l'achat et regroupons vos marchandises.", "We secure the purchase and consolidate your goods."],
    ["Vérification avant l'expédition", "Pre-shipment inspection", "Nous contrôlons la conformité et la qualité avant le départ.", "We check compliance and quality before departure."],
    ["Expédition", "Shipping", "Vos marchandises partent par voie maritime, aérienne ou terrestre.", "Your goods leave by sea, air or land."],
    ["Livraison", "Delivery", "Vous réceptionnez vos marchandises à destination.", "You receive your goods at their destination."],
  ];
  for (const [i, [tFr, tEn, dFr, dEn]] of steps.entries()) {
    await prisma.processStep.upsert({
      where: { number: i + 1 },
      update: {},
      create: { number: i + 1, titleFr: tFr, titleEn: tEn, descriptionFr: dFr, descriptionEn: dEn },
    });
  }

  // ---------- FAQ ----------
  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({
      data: [
        {
          order: 1,
          questionFr: "Quels produits pouvez-vous accompagner ?",
          questionEn: "Which products can you help with?",
          answerFr:
            "Nous accompagnons l'achat de machines, véhicules et pièces détachées, produits industriels et biens de consommation. Décrivez-nous votre besoin : nous vous disons rapidement si nous pouvons le prendre en charge.",
          answerEn:
            "We help with machinery, vehicles and spare parts, industrial products and consumer goods. Tell us what you need and we will quickly let you know whether we can handle it.",
        },
        {
          order: 2,
          questionFr: "Comment démarrer un projet ?",
          questionEn: "How do I start a project?",
          answerFr:
            "Remplissez le formulaire de demande de devis ou écrivez-nous sur WhatsApp. Un conseiller analyse votre besoin et revient vers vous pour en clarifier les détails.",
          answerEn:
            "Fill in the quote request form or message us on WhatsApp. An advisor reviews your request and gets back to you to clarify the details.",
        },
        {
          order: 3,
          questionFr: "Les délais sont-ils garantis ?",
          questionEn: "Are lead times guaranteed?",
          answerFr:
            "Les délais dépendent du fournisseur, du produit et du mode de transport choisi. Nous vous donnons une estimation claire au départ et vous tenons informé à chaque étape.",
          answerEn:
            "Lead times depend on the supplier, the product and the shipping method. We give you a clear estimate upfront and keep you informed at every step.",
        },
      ],
    });
  }

  // ---------- Réalisation (exemple issu de la maquette) ----------
  // ⚠ À remplacer par de vraies photos depuis le dashboard.
  const sourcing = await prisma.service.findUnique({ where: { slug: "sourcing" } });
  await prisma.realisation.upsert({
    where: { slug: "machine-production-chips-douala" },
    update: {},
    create: {
      slug: "machine-production-chips-douala",
      titleFr: "Machine à production de chips",
      titleEn: "Chips production machine",
      location: "Douala, Cameroun",
      excerptFr: "Sourcing et acheminement d'une ligne de production de chips.",
      excerptEn: "Sourcing and shipping of a chips production line.",
      descriptionFr:
        "Accompagnement d'un client de Douala pour l'achat d'une machine de production de chips : recherche du fabricant, négociation, vérification avant expédition et livraison.",
      descriptionEn:
        "We supported a client in Douala in purchasing a chips production machine: manufacturer search, negotiation, pre-shipment inspection and delivery.",
      coverImage: "/images/placeholder-realisation.svg",
      featured: true,
      order: 1,
      serviceId: sourcing?.id,
    },
  });

  console.log("✅ Seed terminé");
  console.log(`   Admin : ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
