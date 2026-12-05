import "server-only";
import { prisma } from "@/lib/prisma";
import { adminUrl, emailLayout, sendEmail } from "@/lib/email";
import { countryName } from "@/lib/countries";

const pays = (c: string | null, locale = "fr") => (c && /^[A-Z]{2}$/.test(c) ? countryName(c, locale === "en" ? "en" : "fr") : c);

/**
 * Notifications par email
 * - à l'équipe (adresse "notifyEmail" des paramètres) : nouvelle demande de devis, nouveau message
 * - au client : accusé de réception de sa demande de devis, avec sa référence
 */

async function teamAddress() {
  const s = await prisma.siteSettings.findUnique({ where: { id: "default" }, select: { notifyEmail: true, email: true } }).catch(() => null);
  return s?.notifyEmail || s?.email || process.env.NOTIFY_EMAIL || null;
}

type DevisForMail = {
  id: string;
  reference: string;
  name: string;
  company: string | null;
  email: string | null;
  whatsapp: string;
  country: string;
  product: string;
  quantity: string | null;
  budget: string | null;
  destination: string | null;
  details: string | null;
  locale: string;
  qualified: boolean;
  service?: { titleFr: string } | null;
};

export async function notifyNewDevis(d: DevisForMail) {
  const to = await teamAddress();
  if (to) {
    const mail = await emailLayout(
      `${d.name} attend votre devis`,
      [
        ["Client", d.company ? `${d.name} (${d.company})` : d.name],
        ["WhatsApp", d.whatsapp],
        ["Email", d.email],
        ["Pays", pays(d.country)],
        ["Pôle", d.service?.titleFr],
        ["Besoin", d.product],
        ["Quantité", d.quantity],
        ["Budget", d.budget],
        ["Destination", d.destination],
        ["Détails", d.details],
        ["Qualifiée", d.qualified ? "Oui" : "Non (à compléter)"],
      ],
      { label: "Répondre depuis le dashboard", url: adminUrl(`/devis/${d.id}`) },
      undefined,
      { eyebrow: `Nouvelle demande de devis · ${d.reference}`, preheader: `${d.product} — ${pays(d.country)}` },
    );
    await sendEmail({ to, subject: `🟡 Devis ${d.reference} — ${d.name} (${pays(d.country)})`, replyTo: d.email ?? undefined, ...mail });
  }

  // Accusé de réception au client (s'il a donné son email)
  if (d.email) {
    const en = d.locale === "en";
    const mail = await emailLayout(
      en ? "Request received" : "Demande bien reçue",
      [
        [en ? "Reference" : "Référence", d.reference],
        [en ? "Your need" : "Votre besoin", d.product],
      ],
      undefined,
      en
        ? `Hello ${d.name}, thank you for your request. A NJ Global Trade advisor will contact you within 24 to 48 hours, by WhatsApp or email. Keep your reference for any follow-up.`
        : `Bonjour ${d.name}, merci pour votre demande. Un conseiller NJ Global Trade vous recontacte sous 24 à 48 h, par WhatsApp ou par email. Conservez votre référence pour tout suivi.`,
      { eyebrow: en ? `Quote request · ${d.reference}` : `Demande de devis · ${d.reference}`, locale: d.locale },
    );
    await sendEmail({
      to: d.email,
      subject: en ? `Your quote request ${d.reference} — NJ Global Trade` : `Votre demande de devis ${d.reference} — NJ Global Trade`,
      replyTo: to ?? undefined,
      ...mail,
    });
  }
}

export async function notifyNewMessage(m: { id: string; name: string; email: string; phone: string | null; country: string | null; message: string }) {
  const to = await teamAddress();
  if (!to) return;
  const mail = await emailLayout(
    `${m.name} vous a écrit`,
    [
      ["Email", m.email],
      ["Téléphone", m.phone],
      ["Pays", pays(m.country)],
      ["Message", m.message],
    ],
    { label: "Répondre depuis le dashboard", url: adminUrl(`/messages/${m.id}`) },
    undefined,
    { eyebrow: "Nouveau message · formulaire de contact", preheader: m.message.slice(0, 120) },
  );
  await sendEmail({ to, subject: `✉️ Message de ${m.name}`, replyTo: m.email, ...mail });
}
