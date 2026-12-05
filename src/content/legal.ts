/**
 * Contenu des pages légales (FR/EN).
 * ⚠ Modèle rédigé à partir de ce que le site collecte réellement.
 *   Les mentions [À COMPLÉTER] doivent être renseignées et le texte validé
 *   par NJ Global Trade (idéalement relu par un juriste) avant la mise en ligne.
 */

type Ctx = {
  siteName: string;
  email: string;
  phone: string;
  mainAddress: string;
  otherOffices: string;
  siteUrl: string;
};

export type LegalSection = { title: string; body: string[] };

export function legalNotice(locale: string, c: Ctx): LegalSection[] {
  if (locale === "en") {
    return [
      {
        title: "Site publisher",
        body: [
          `${c.siteName} — [TO COMPLETE: legal form, share capital, trade register number (RCCM)].`,
          `Head office: ${c.mainAddress}.`,
          `Other offices: ${c.otherOffices}.`,
          `Email: ${c.email} — Phone: ${c.phone}.`,
          "Publication director: [TO COMPLETE: name and position].",
        ],
      },
      {
        title: "Hosting",
        body: [
          "Website: Vercel Inc., San Francisco, California, USA — vercel.com. [TO COMPLETE: postal address shown in your Vercel contract].",
          "Database: Neon (Databricks) — neon.tech, servers located in the region chosen when creating the project.",
        ],
      },
      {
        title: "Intellectual property",
        body: [
          `All content on ${c.siteUrl} (texts, logo, visuals, layout) is the property of ${c.siteName} or used with permission. Any reproduction without prior written consent is prohibited.`,
        ],
      },
      {
        title: "Liability",
        body: [
          "Information on this site is provided for general purposes and may change. Lead times, prices and conditions are only binding once confirmed in writing in a quote.",
        ],
      },
    ];
  }
  return [
    {
      title: "Éditeur du site",
      body: [
        `${c.siteName} — [À COMPLÉTER : forme juridique, capital social, numéro RCCM].`,
        `Siège : ${c.mainAddress}.`,
        `Autres bureaux : ${c.otherOffices}.`,
        `Email : ${c.email} — Téléphone : ${c.phone}.`,
        "Directeur de la publication : [À COMPLÉTER : nom et fonction].",
      ],
    },
    {
      title: "Hébergement",
      body: [
        "Site : Vercel Inc., San Francisco, Californie, États-Unis — vercel.com. [À COMPLÉTER : adresse postale indiquée dans votre contrat Vercel].",
        "Base de données : Neon (Databricks) — neon.tech, serveurs situés dans la région choisie à la création du projet.",
      ],
    },
    {
      title: "Propriété intellectuelle",
      body: [
        `L'ensemble des contenus de ${c.siteUrl} (textes, logo, visuels, mise en page) est la propriété de ${c.siteName} ou utilisé avec autorisation. Toute reproduction sans accord écrit préalable est interdite.`,
      ],
    },
    {
      title: "Responsabilité",
      body: [
        "Les informations de ce site sont fournies à titre général et peuvent évoluer. Les délais, prix et conditions n'engagent NJ Global Trade qu'une fois confirmés par écrit dans un devis.",
      ],
    },
  ];
}

export function privacyPolicy(locale: string, c: Ctx): LegalSection[] {
  if (locale === "en") {
    return [
      {
        title: "Who is responsible for your data?",
        body: [`${c.siteName}, ${c.mainAddress}. Contact: ${c.email}.`],
      },
      {
        title: "What data do we collect?",
        body: [
          "Quote request form: name, WhatsApp/phone number, country, email (optional), company (optional), description of your need, quantity, budget and destination (optional).",
          "Contact form: name, email, phone (optional), country, message.",
          "Newsletter: email address.",
          "Usage statistics: we count clicks on the WhatsApp button (page and language only, no personal data).",
        ],
      },
      {
        title: "Why?",
        body: [
          "To answer your request, prepare a quote and follow up on your project (steps taken at your request).",
          "To send you our news if you subscribed to the newsletter (your consent, which you can withdraw at any time).",
        ],
      },
      {
        title: "Who can access it?",
        body: [
          `Only the ${c.siteName} team. Our technical providers store data on our behalf: Vercel (hosting), Neon (database) and Resend (sending emails). Your data is never sold.`,
          "These providers may store data outside your country, in particular in the United States or Europe.",
        ],
      },
      {
        title: "How long do we keep it?",
        body: ["[TO COMPLETE: e.g. 3 years after the last contact for requests; until unsubscription for the newsletter]."],
      },
      {
        title: "Your rights",
        body: [
          `You can access, correct or delete your data, or object to its use, by writing to ${c.email}. We reply as soon as possible.`,
          "These rights are provided by the applicable personal data protection rules, in particular Cameroonian law and, for visitors located in the European Union, the GDPR.",
        ],
      },
      {
        title: "Cookies",
        body: ["The site uses no advertising or tracking cookies. Details and settings are on our cookie policy page."],
      },
    ];
  }
  return [
    {
      title: "Qui est responsable de vos données ?",
      body: [`${c.siteName}, ${c.mainAddress}. Contact : ${c.email}.`],
    },
    {
      title: "Quelles données collectons-nous ?",
      body: [
        "Formulaire de devis : nom, numéro WhatsApp/téléphone, pays, email (facultatif), entreprise (facultatif), description de votre besoin, quantité, budget et destination (facultatifs).",
        "Formulaire de contact : nom, email, téléphone (facultatif), pays, message.",
        "Newsletter : adresse email.",
        "Statistiques d'usage : nous comptons les clics sur le bouton WhatsApp (page et langue uniquement, aucune donnée personnelle).",
      ],
    },
    {
      title: "Pourquoi ?",
      body: [
        "Pour répondre à votre demande, établir un devis et suivre votre projet (démarches faites à votre demande).",
        "Pour vous envoyer nos nouveautés si vous êtes inscrit à la newsletter (votre consentement, retirable à tout moment).",
      ],
    },
    {
      title: "Qui y a accès ?",
      body: [
        `Uniquement l'équipe ${c.siteName}. Nos prestataires techniques stockent les données pour notre compte : Vercel (hébergement), Neon (base de données) et Resend (envoi des emails). Vos données ne sont jamais vendues.`,
        "Ces prestataires peuvent stocker les données hors de votre pays, notamment aux États-Unis ou en Europe.",
      ],
    },
    {
      title: "Combien de temps les gardons-nous ?",
      body: ["[À COMPLÉTER : par exemple 3 ans après le dernier contact pour les demandes ; jusqu'à la désinscription pour la newsletter]."],
    },
    {
      title: "Vos droits",
      body: [
        `Vous pouvez accéder à vos données, les corriger, les supprimer ou vous opposer à leur utilisation en écrivant à ${c.email}. Nous répondons dans les meilleurs délais.`,
        "Ces droits sont prévus par la réglementation applicable en matière de protection des données personnelles, notamment la loi camerounaise et, pour les visiteurs situés dans l'Union européenne, le RGPD.",
      ],
    },
    {
      title: "Cookies",
      body: ["Le site n'utilise aucun cookie publicitaire ni de pistage. Le détail et le réglage de vos choix figurent sur notre page « Politique de gestion des cookies »."],
    },
  ];
}

/** Politique de gestion des cookies — reflète exactement ce que le site dépose */
export function cookiePolicy(locale: string, c: Ctx): LegalSection[] {
  if (locale === "en") {
    return [
      {
        title: "What is a cookie?",
        body: [
          "A cookie is a small text file stored by your browser when you visit a website. It lets the site remember information, such as your choices, from one visit to the next.",
        ],
      },
      {
        title: "Cookies used on this site",
        body: [
          "nj_consent — essential — remembers your cookie choices (accepted or refused audience measurement) — kept 6 months.",
          "No advertising, social network or cross-site tracking cookie is placed. The language is part of the address (/en), so no language cookie is needed.",
        ],
      },
      {
        title: "Audience measurement (optional)",
        body: [
          "Only if you accept: we count clicks on the WhatsApp button, recording only the page and the language. No cookie is added for this, no identifier is created and nothing is shared with third parties.",
          "If you refuse, nothing is counted.",
        ],
      },
      {
        title: "Third-party content",
        body: [
          "Map: when you open \"View on map\", map images are loaded from OpenStreetMap, which receives your IP address like any website you visit. No cookie is placed.",
          "Directions: if you ask for directions, your position is sent to the route calculation service (OSRM) only to draw the route, after your browser has asked for your permission.",
          "WhatsApp and WeChat links open the corresponding applications, which apply their own policies.",
        ],
      },
      {
        title: "Changing your choices",
        body: [
          "You can change your choices at any time with the \"Manage cookies\" link at the bottom of every page, or with the button below. You can also delete cookies in your browser settings.",
          `Questions: ${c.email}.`,
        ],
      },
    ];
  }
  return [
    {
      title: "Qu'est-ce qu'un cookie ?",
      body: [
        "Un cookie est un petit fichier texte enregistré par votre navigateur lorsque vous visitez un site. Il permet au site de se souvenir d'informations, comme vos choix, d'une visite à l'autre.",
      ],
    },
    {
      title: "Les cookies utilisés sur ce site",
      body: [
        "nj_consent — essentiel — mémorise vos choix en matière de cookies (mesure d'audience acceptée ou refusée) — conservé 6 mois.",
        "Aucun cookie publicitaire, de réseau social ou de pistage entre sites n'est déposé. La langue fait partie de l'adresse (/en) : aucun cookie de langue n'est nécessaire.",
      ],
    },
    {
      title: "Mesure d'audience (facultative)",
      body: [
        "Uniquement si vous l'acceptez : nous comptons les clics sur le bouton WhatsApp, en enregistrant seulement la page et la langue. Aucun cookie supplémentaire, aucun identifiant, aucun partage avec des tiers.",
        "Si vous refusez, rien n'est comptabilisé.",
      ],
    },
    {
      title: "Contenus de services tiers",
      body: [
        "Carte : lorsque vous ouvrez « Voir sur la carte », les images de la carte sont chargées depuis OpenStreetMap, qui reçoit votre adresse IP comme tout site consulté. Aucun cookie n'est déposé.",
        "Itinéraire : si vous demandez un itinéraire, votre position est transmise au service de calcul d'itinéraire (OSRM) uniquement pour tracer la route, après l'autorisation demandée par votre navigateur.",
        "Les liens WhatsApp et WeChat ouvrent les applications correspondantes, qui appliquent leurs propres règles.",
      ],
    },
    {
      title: "Modifier vos choix",
      body: [
        "Vous pouvez modifier vos choix à tout moment avec le lien « Gérer les cookies » en bas de chaque page, ou avec le bouton ci-dessous. Vous pouvez aussi supprimer les cookies depuis les réglages de votre navigateur.",
        `Questions : ${c.email}.`,
      ],
    },
  ];
}
