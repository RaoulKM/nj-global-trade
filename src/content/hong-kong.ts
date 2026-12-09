/**
 * Offre « Société à Hong Kong » — contenu de la fiche « NJ Global Trade - Société à Hong Kong 2027 » (PDF).
 * Page : /societe-hong-kong · Fiche PDF téléchargeable : public/docs/
 * Si la fiche change : remplacer les PDF FR et EN (mêmes noms, ou mettre à jour HK_PDFS) et ajuster les textes ci-dessous.
 */

export const HK_PAGE = "/societe-hong-kong";
export const HK_OFFER_SLUG = "pack-societe-hong-kong";
/** Fiche PDF en deux langues (même contenu, même mise en page) */
export const HK_PDFS = [
  {
    lang: "fr",
    label: "Français",
    href: "/docs/NJ-Global-Trade-Societe-Hong-Kong-2027.pdf",
    fileName: "NJ-Global-Trade-Societe-Hong-Kong-2027.pdf",
    sizeFr: "116 Ko",
    sizeEn: "116 KB",
  },
  {
    lang: "en",
    label: "English",
    href: "/docs/NJ-Global-Trade-Hong-Kong-Company-2027.pdf",
    fileName: "NJ-Global-Trade-Hong-Kong-Company-2027.pdf",
    sizeFr: "96 Ko",
    sizeEn: "96 KB",
  },
] as const;

/** Les deux fiches, celle de la langue de la page en premier */
export const hkPdfs = (locale: string) => (locale === "en" ? [HK_PDFS[1], HK_PDFS[0]] : [HK_PDFS[0], HK_PDFS[1]]);

/** Fin de validité des tarifs (affichée sur la page) */
export const HK_VALID_UNTIL = "2027-03-31";

type L = { fr: string; en: string };
const l = (fr: string, en: string): L => ({ fr, en });

export const HK = {
  eyebrow: l("S'implanter en Asie · Tarifs 2027", "Set up in Asia · 2027 prices"),
  title: l("Votre société à <m>Hong Kong</m>, à distance", "Your company in <m>Hong Kong</m>, set up remotely"),
  subtitle: l(
    "Vous voulez acheter en Chine et facturer vos clients partout dans le monde, sans vous déplacer ? Nous créons votre société à Hong Kong en 3 à 5 jours ouvrés et vous accompagnons en français, de la consultation jusqu'à l'ouverture de votre compte professionnel.",
    "Want to buy in China and invoice your customers anywhere in the world, without travelling? We set up your Hong Kong company in 3 to 5 working days and support you in French, from the first consultation to the opening of your business account.",
  ),
  tagline: l("Création d'entreprise · Compte multidevises · Accompagnement en français", "Company set-up · Multi-currency account · Support in French"),

  facts: [
    { value: l("3 à 5", "3 to 5"), label: l("jours ouvrés pour créer la société", "working days to set up the company") },
    { value: l("100 %", "100%"), label: l("à distance, sans vous déplacer", "remote, no travel needed") },
    { value: l("923 000 F", "923,000 F"), label: l("≈ 1 405 € · tout le pack, honoraires compris", "≈ €1,405 · full pack, fees included") },
    { value: l("2", "2"), label: l("dirigeants ou actionnaires inclus", "directors or shareholders included") },
  ],

  warning: l(
    "Une société à Hong Kong ne donne ni visa ni permis de séjour. Pour vivre et travailler en Chine, voyez notre Pack Installation Chine.",
    "A Hong Kong company does not give you a visa or a residence permit. To live and work in China, see our China Settlement Pack.",
  ),

  getTitle: l("Ce que vous obtenez", "What you get"),
  get: [
    { icon: "building", title: l("Votre société", "Your company"), text: l("Créée à Hong Kong, frais de l'État inclus, avec ses statuts, ses certificats et ses cachets.", "Incorporated in Hong Kong, government fees included, with its articles, certificates and company chops.") },
    { icon: "map-pin", title: l("Secrétariat et adresse", "Secretary and address"), text: l("Le secrétariat de société et une adresse à Hong Kong, inclus la première année.", "Company secretary and a Hong Kong address, included for the first year.") },
    { icon: "wallet", title: l("Compte multidevises", "Multi-currency account"), text: l("Un compte professionnel multidevises : Airwallex, XTransfer ou banque.", "A multi-currency business account: Airwallex, XTransfer or a bank.") },
    { icon: "languages", title: l("Un seul interlocuteur, en français", "One contact, in French"), text: l("Une interface unique en français, sans avoir à vous déplacer.", "A single French-speaking contact, with no need to travel.") },
  ],

  priceTitle: l("Le Pack Société Hong Kong", "The Hong Kong Company Pack"),
  priceCols: { service: l("Service", "Service"), rmb: l("RMB", "RMB"), eur: l("€ (env.)", "€ (approx.)"), fcfa: l("FCFA (env.)", "FCFA (approx.)") },
  priceRows: [
    { label: l("Création de la société, frais de l'État inclus, statuts, certificats, cachets", "Company set-up, government fees included, articles, certificates, chops"), rmb: "6 700", eur: "895", fcfa: "586 000" },
    { label: l("Secrétariat de société et adresse à Hong Kong, 1re année", "Company secretary and Hong Kong address, 1st year"), rmb: l("Inclus", "Included"), eur: "—", fcfa: "—" },
    { label: l("Compte professionnel multidevises (Airwallex, XTransfer ou banque)", "Multi-currency business account (Airwallex, XTransfer or bank)"), rmb: "1 600", eur: "215", fcfa: "140 000" },
    { label: l("Accompagnement NJ Global Trade en français", "NJ Global Trade support in French"), rmb: "2 250", eur: "300", fcfa: "197 000" },
  ],
  priceTotal: { label: l("Pack Société Hong Kong", "Hong Kong Company Pack"), rmb: "10 550", eur: "1 405", fcfa: "923 000" },
  priceYearly: {
    label: l("À partir de la 2e année : maintenance tout compris (comptabilité, audit, impôts, adresse, revue annuelle)", "From year 2: all-inclusive maintenance (accounting, audit, tax, address, annual return)"),
    rmb: l("6 500 / an", "6,500 / yr"),
    eur: l("865 / an", "865 / yr"),
    fcfa: l("568 000 / an", "568,000 / yr"),
  },
  priceNote: l(
    "Jusqu'à 2 dirigeants ou actionnaires inclus. L'ouverture du compte est décidée par l'établissement.",
    "Up to 2 directors or shareholders included. The account opening is decided by the institution.",
  ),

  stepsTitle: l("Comment ça se passe", "How it works"),
  steps: [
    { title: l("Consultation", "Consultation"), text: l("45 min en visio ou sur WhatsApp : nous étudions votre projet et votre activité. 35 000 F / 95 €, déduits si vous signez.", "45 min by video or WhatsApp: we review your project and business. 35,000 F / €95, deducted if you sign."), time: l("Sous 48 h", "Within 48 h") },
    { title: l("Devis et signature", "Quote and signature"), text: l("Devis écrit et détaillé. Vous réglez 50 % de nos honoraires.", "Detailed written quote. You pay 50% of our fees."), time: l("1 à 2 jours", "1 to 2 days") },
    { title: l("Envoi des documents", "Sending your documents"), text: l("Passeport, justificatif de domicile, noms et activité de la société.", "Passport, proof of address, company names and business activity."), time: l("Selon vous", "Up to you") },
    { title: l("Création de la société", "Company set-up"), text: l("Dépôt, certificat de constitution, statuts et cachets. Solde de nos honoraires à la remise du certificat de constitution.", "Filing, certificate of incorporation, articles and chops. Balance of our fees when you receive the certificate of incorporation."), time: l("3 à 5 jours ouvrés", "3 to 5 working days") },
    { title: l("Compte professionnel", "Business account"), text: l("Constitution et dépôt du dossier d'ouverture du compte multidevises.", "We prepare and file the multi-currency account application."), time: l("Selon l'établissement", "Depends on the institution") },
  ],

  docsTitle: l("Documents à fournir", "Documents to provide"),
  docs: [
    l("Le passeport de chaque dirigeant et actionnaire. L'adresse de la société à Hong Kong, c'est nous qui la fournissons.", "The passport of each director and shareholder. We provide the company's Hong Kong address."),
    l("Un justificatif de domicile personnel de moins de 3 mois (facture, relevé bancaire…). Vous ne pouvez pas le fournir ? Parlez-nous-en, nous trouverons une solution.", "A personal proof of address less than 3 months old (bill, bank statement…). Can't provide one? Talk to us, we'll find a solution."),
    l("Deux ou trois noms de société, par ordre de préférence.", "Two or three company names, in order of preference."),
    l("L'activité de la société et la répartition des parts entre actionnaires.", "The company's business activity and how shares are split between shareholders."),
  ],
  docsNote: l("L'établissement qui ouvre le compte peut demander des pièces complémentaires.", "The institution opening the account may ask for additional documents."),

  compareTitle: l("Chine ou Hong Kong : comment choisir ?", "China or Hong Kong: how to choose?"),
  compareCols: { criteria: l("", ""), china: l("Société en Chine", "Company in China"), hk: l("Société à Hong Kong", "Company in Hong Kong") },
  compare: [
    { criteria: l("Vivre et travailler en Chine", "Live and work in China"), china: l("Oui, avec permis de travail et de résidence", "Yes, with work and residence permits"), hk: l("Non", "No") },
    { criteria: l("Présence nécessaire", "Presence required"), china: l("Oui, en Chine", "Yes, in China"), hk: l("Non, tout à distance", "No, fully remote") },
    { criteria: l("Délai", "Timeline"), china: l("20 à 40 jours ouvrés", "20 to 40 working days"), hk: l("3 à 5 jours ouvrés", "3 to 5 working days") },
    { criteria: l("Budget de départ", "Starting budget"), china: l("env. 3 480 € (Guangzhou)", "approx. €3,480 (Guangzhou)"), hk: l("env. 1 405 €", "approx. €1,405") },
  ],
  compareLink: l("Voir le Pack Installation Chine", "See the China Settlement Pack"),

  goodTitle: l("Bon à savoir", "Good to know"),
  good: [
    l("Les prix en euros et en FCFA sont donnés à titre indicatif (1 € = 7,5 RMB ; 1 € = 655,957 FCFA). Le montant facturé est celui en RMB, ou sa contre-valeur au jour du paiement.", "Prices in euros and FCFA are indicative (€1 = 7.5 RMB; €1 = 655.957 FCFA). The amount invoiced is the RMB amount, or its equivalent on the day of payment."),
    l("Ces prix couvrent une seule constitution de dossier. Un dossier à refaire suite à un document manquant ou erroné peut être facturé.", "These prices cover one application. A file that has to be redone because of a missing or incorrect document may be charged."),
    l("Paiement : Orange Money, MTN MoMo, virement ou espèces à Douala ; virement depuis l'Europe et le Canada. Nos coordonnées de paiement vous sont envoyées sur WhatsApp, jamais par un autre canal.", "Payment: Orange Money, MTN MoMo, bank transfer or cash in Douala; bank transfer from Europe and Canada. Our payment details are sent to you on WhatsApp, never through any other channel."),
    l("Tarifs valables jusqu'au 31 mars 2027, sous réserve d'une hausse des frais administratifs.", "Prices valid until 31 March 2027, subject to any increase in government fees."),
  ],
  liveHk: l(
    "Vous envisagez de vivre à Hong Kong ? Parlons-en pendant la consultation : nous étudions votre projet et vous orientons.",
    "Thinking of living in Hong Kong? Let's talk about it during the consultation: we'll review your project and point you in the right direction.",
  ),

  pdfTitle: l("Toute l'offre dans une fiche PDF", "The whole offer in one PDF sheet"),
  pdfText: l(
    "Tarifs, étapes, documents à fournir et comparatif Chine / Hong Kong : téléchargez la fiche pour la garder ou la partager.",
    "Prices, steps, documents to provide and the China / Hong Kong comparison: download the sheet to keep or share it.",
  ),
  nextTitle: l("Prochaine étape", "Next step"),
  nextText: l(
    "Écrivez-nous sur WhatsApp avec le mot « HONG KONG », votre pays et votre projet. Nous fixons votre consultation sous 48 heures.",
    "Message us on WhatsApp with the word “HONG KONG”, your country and your project. We'll book your consultation within 48 hours.",
  ),
  whatsappMessage: l("HONG KONG\nPays : \nProjet : ", "HONG KONG\nCountry: \nProject: "),

  // Libellés des boutons
  ctaChoose: l("Je choisis cette offre", "I choose this plan"),
  ctaDownload: l("Télécharger la fiche PDF", "Download the PDF sheet"),
  ctaWhatsapp: l("Écrire « HONG KONG » sur WhatsApp", "Send “HONG KONG” on WhatsApp"),
  ctaDiscover: l("Découvrir l'offre", "Discover the offer"),
  validUntil: l("Tarifs valables jusqu'au 31 mars 2027", "Prices valid until 31 March 2027"),

  // Bandeau de mise en avant (accueil, page Tarifs)
  spotEyebrow: l("Nouveau · S'implanter en Asie", "New · Set up in Asia"),
  spotTitle: l("Votre société à <m>Hong Kong</m>, créée à distance", "Your <m>Hong Kong</m> company, set up remotely"),
  spotText: l(
    "Achetez en Chine et facturez partout dans le monde avec une société internationale et un compte multidevises. Sans vous déplacer, avec un suivi en français.",
    "Buy in China and invoice anywhere in the world with an international company and a multi-currency account. No travel, with support in French.",
  ),
  spotFrom: l("dès", "from"),
  spotPrice: l("923 000 FCFA", "923,000 FCFA"),
  spotPriceNote: l("≈ 1 405 € · 2 050 CA$, honoraires compris", "≈ €1,405 · CA$2,050, fees included"),
  detailLink: l("Fiche détaillée et PDF", "Full details and PDF"),

  // Carte « Implantation en Asie » de la grille Services
  cardNew: l("Nouveau", "New"),
  cardHk: { title: l("Société à Hong Kong", "Company in Hong Kong"), meta: l("À distance · 3 à 5 jours ouvrés", "Remote · 3 to 5 working days"), price: l("923 000 F", "923,000 F") },
  cardCn: { title: l("Société en Chine", "Company in China"), meta: l("Avec permis · 20 à 40 jours ouvrés", "With permits · 20 to 40 working days"), price: l("2 285 000 F", "2,285,000 F") },
  cardFrom: l("dès", "from"),
  // ---------- Page « Le dossier » (maquette B validée le 9 décembre 2026) ----------
  crumbImplantation: l("Implantation en Asie", "Set up in Asia"),
  crumbHk: l("Hong Kong", "Hong Kong"),
  heroTitle: l("Votre société à <m>Hong Kong</m> en 5 jours, sans bouger de chez vous", "Your <m>Hong Kong</m> company in 5 days, without leaving home"),
  heroText: l(
    "Achetez en Chine, facturez partout dans le monde. Nous créons la société, ouvrons votre compte multidevises et vous suivons en français.",
    "Buy in China, invoice anywhere in the world. We set up the company, open your multi-currency account and support you in French.",
  ),
  heroPrice: l("dès <b>923 000 FCFA</b> · ≈ 1 405 € · 2 050 CA$, honoraires compris", "from <b>923,000 FCFA</b> · ≈ €1,405 · CA$2,050, fees included"),
  certRegistry: l("Hong Kong · Companies Registry", "Hong Kong · Companies Registry"),
  certName: l("VOTRE SOCIÉTÉ LIMITED", "YOUR COMPANY LIMITED"),

  band: [
    { value: l("3 à 5 jours", "3 to 5 days"), label: l("pour créer la société", "to set up the company") },
    { value: l("100 % à distance", "100% remote"), label: l("aucun voyage", "no travel") },
    { value: l("Multidevises", "Multi-currency"), label: l("Airwallex, XTransfer ou banque", "Airwallex, XTransfer or bank") },
    { value: l("En français", "In French"), label: l("un seul interlocuteur", "one single contact") },
  ],

  calEyebrow: l("Votre calendrier", "Your timeline"),
  calTitle: l("Jour après jour", "Day by day"),
  cal: [
    { time: l("Sous 48 h", "Within 48 h"), title: l("Consultation de 45 min", "45-min consultation"), text: l("En visio ou sur WhatsApp. 35 000 F / 95 €, déduits si vous signez.", "By video or WhatsApp. 35,000 F / €95, deducted if you sign.") },
    { time: l("1 à 2 jours", "1 to 2 days"), title: l("Devis et signature", "Quote and signature"), text: l("Devis écrit. Vous réglez 50 % de nos honoraires.", "Written quote. You pay 50% of our fees.") },
    { time: l("À votre rythme", "At your pace"), title: l("Vous envoyez vos documents", "You send your documents"), text: l("Passeport, justificatif de domicile, 2 ou 3 noms de société, activité et répartition des parts.", "Passport, proof of address, 2 or 3 company names, business activity and share split.") },
    { time: l("3 à 5 jours ouvrés", "3 to 5 working days"), title: l("Votre société existe", "Your company exists"), text: l("Certificat de constitution, statuts et cachets. Solde de nos honoraires à la remise du certificat.", "Certificate of incorporation, articles and chops. Balance of our fees when you receive the certificate."), key: true },
    { time: l("Selon l'établissement", "Depends on the institution"), title: l("Compte professionnel ouvert", "Business account opened"), text: l("Nous montons et déposons le dossier d'ouverture du compte multidevises.", "We prepare and file the multi-currency account application.") },
  ],

  asideSub: l("10 550 RMB · ≈ 1 405 € · tout compris la 1re année", "10,550 RMB · ≈ €1,405 · all included for year 1"),
  aside: [
    { label: l("Création + frais de l'État", "Set-up + government fees"), value: l("586 000 F", "586,000 F") },
    { label: l("Secrétariat + adresse", "Secretary + address"), value: l("Inclus", "Included"), gold: true },
    { label: l("Compte multidevises", "Multi-currency account"), value: l("140 000 F", "140,000 F") },
    { label: l("Accompagnement NJ", "NJ support"), value: l("197 000 F", "197,000 F") },
  ],
  asideYearly: l("Dès la 2e année : maintenance dès 568 000 F (865 €) / an.", "From year 2: maintenance from 568,000 F (€865) / year."),
  asideFine: l(
    "Jusqu'à 2 dirigeants ou actionnaires inclus. Prix en RMB facturés à leur contre-valeur. Nos coordonnées de paiement vous sont envoyées sur WhatsApp, jamais par un autre canal. Tarifs valables jusqu'au 31 mars 2027.",
    "Up to 2 directors or shareholders included. Prices are invoiced in RMB at their equivalent value. Our payment details are sent to you on WhatsApp, never through any other channel. Prices valid until 31 March 2027.",
  ),
  whatsappShort: l("Écrire « HONG KONG » sur WhatsApp", "Send “HONG KONG” on WhatsApp"),

  chinaTitle: l("Vous voulez vivre en Chine ?", "Want to live in China?"),
  chinaText: l(
    "Une société à Hong Kong ne donne ni visa ni permis de séjour. Pour travailler sur place, il vous faut une société en Chine et des permis.",
    "A Hong Kong company does not give you a visa or a residence permit. To work there, you need a company in China and permits.",
  ),
  chinaLink: l("Voir le Pack Installation Chine", "See the China Settlement Pack"),
  miniHk: { title: l("Hong Kong", "Hong Kong"), text: l("À distance · 3 à 5 jours · ≈ 1 405 € · pas de permis", "Remote · 3 to 5 days · ≈ €1,405 · no permits") },
  miniCn: { title: l("Chine", "China"), text: l("Sur place · 20 à 40 jours · ≈ 3 480 € · permis de travail et de résidence", "On site · 20 to 40 days · ≈ €3,480 · work and residence permits") },

  pdfTitle3: l("Toute l'offre en 3 pages", "The whole offer in 3 pages"),
  pdfText3: l(
    "Tarifs, étapes, documents à fournir, comparatif Chine / Hong Kong et modes de paiement. En français et en anglais, à garder ou à partager avec votre associé.",
    "Prices, steps, documents to provide, China / Hong Kong comparison and payment methods. In English and French, to keep or share with your partner.",
  ),
  pdfButton: l("Télécharger", "Download"),
  pdfShort: l("Fiche PDF", "PDF sheet"),
  pdfBoth: l("PDF · 3 pages · en français et en anglais", "PDF · 3 pages · in English and French"),
} as const;

/** Texte d'un champ bilingue selon la langue */
export const hk = (v: L, locale: string) => (locale === "en" ? v.en : v.fr);
