/**
 * Modèles de réponse aux demandes de devis (FR / EN selon la langue du client).
 * Variables : {name} {reference} {product} {sender}
 */
export type TemplateKey = "accuse" | "infos" | "devis" | "relance";

export const TEMPLATE_LABELS: Record<TemplateKey, string> = {
  accuse: "Accusé de réception",
  infos: "Demander des précisions",
  devis: "Envoi du devis",
  relance: "Relance",
};

const T: Record<"fr" | "en", Record<TemplateKey, { subject: string; body: string }>> = {
  fr: {
    accuse: {
      subject: "Votre demande {reference} — NJ Global Trade",
      body: "Bonjour {name},\n\nMerci pour votre demande concernant « {product} ». Elle est bien prise en charge par notre équipe.\n\nNous lançons dès maintenant la recherche de fournisseurs et revenons vers vous sous 48 h avec une première sélection et une estimation (prix, délais, transport).\n\nBien cordialement,\n{sender}\nNJ Global Trade",
    },
    infos: {
      subject: "Quelques précisions pour votre demande {reference}",
      body: "Bonjour {name},\n\nPour vous proposer les meilleures offres sur « {product} », pourriez-vous nous préciser :\n- la quantité exacte souhaitée ;\n- les caractéristiques techniques (dimensions, puissance, matière…) ;\n- votre budget indicatif ;\n- la ville de livraison et la date souhaitée.\n\nDes photos ou une fiche produit nous aident aussi beaucoup.\n\nBien cordialement,\n{sender}\nNJ Global Trade",
    },
    devis: {
      subject: "Votre devis {reference} — NJ Global Trade",
      body: "Bonjour {name},\n\nVous trouverez ci-dessous notre proposition pour « {product} » :\n\n- Prix produit : …\n- Transport et dédouanement : …\n- Délai estimé : …\n- Validité de l'offre : 15 jours\n\nNous restons disponibles pour en discuter par WhatsApp ou en visio.\n\nBien cordialement,\n{sender}\nNJ Global Trade",
    },
    relance: {
      subject: "Suite à votre demande {reference}",
      body: "Bonjour {name},\n\nAvez-vous pu consulter notre proposition pour « {product} » ? Nous serions ravis de répondre à vos questions ou d'ajuster l'offre.\n\nBien cordialement,\n{sender}\nNJ Global Trade",
    },
  },
  en: {
    accuse: {
      subject: "Your request {reference} — NJ Global Trade",
      body: "Hello {name},\n\nThank you for your request regarding \"{product}\". Our team is now handling it.\n\nWe are starting the supplier search and will get back to you within 48 hours with a first selection and an estimate (price, lead time, shipping).\n\nBest regards,\n{sender}\nNJ Global Trade",
    },
    infos: {
      subject: "A few details for your request {reference}",
      body: "Hello {name},\n\nTo find you the best offers for \"{product}\", could you tell us:\n- the exact quantity;\n- the technical specifications (size, power, material…);\n- your indicative budget;\n- the delivery city and desired date.\n\nPhotos or a product sheet also help a lot.\n\nBest regards,\n{sender}\nNJ Global Trade",
    },
    devis: {
      subject: "Your quote {reference} — NJ Global Trade",
      body: "Hello {name},\n\nPlease find below our proposal for \"{product}\":\n\n- Product price: …\n- Shipping and customs: …\n- Estimated lead time: …\n- Offer valid for 15 days\n\nWe are happy to discuss it on WhatsApp or by video call.\n\nBest regards,\n{sender}\nNJ Global Trade",
    },
    relance: {
      subject: "Following up on your request {reference}",
      body: "Hello {name},\n\nHave you had a chance to review our proposal for \"{product}\"? We would be glad to answer your questions or adjust the offer.\n\nBest regards,\n{sender}\nNJ Global Trade",
    },
  },
};

export function fillTemplate(key: TemplateKey, locale: string, vars: Record<string, string>) {
  const t = T[locale === "en" ? "en" : "fr"][key];
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  return { subject: fill(t.subject), body: fill(t.body) };
}

export function allTemplates(locale: string, vars: Record<string, string>) {
  return (Object.keys(TEMPLATE_LABELS) as TemplateKey[]).map((key) => ({ key, label: TEMPLATE_LABELS[key], ...fillTemplate(key, locale, vars) }));
}
