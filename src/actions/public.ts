"use server";

import { prisma } from "@/lib/prisma";
import {
  contactSchema,
  devisSchema,
  newsletterSchema,
  type ActionResult,
  type ContactInput,
  type DevisInput,
  type NewsletterInput,
} from "@/lib/validations";

/**
 * Actions serveur des formulaires publics.
 * Les emails de notification (Resend) seront branchés à l'étape 3.
 */

// Référence lisible : NJ-2612-K4F9
function makeReference() {
  const d = new Date();
  const yymm = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NJ-${yymm}-${rand}`;
}

// Demande "qualifiée" (cahier des charges §2.6) : pays + besoin décrit en >= 15 mots
function isQualified(data: DevisInput) {
  const words = `${data.product} ${data.details ?? ""}`.trim().split(/\s+/).filter(Boolean).length;
  return Boolean(data.country) && words >= 15;
}

const cleanLocale = (locale?: string) => (locale === "en" ? "en" : "fr");

export async function submitDevis(input: DevisInput, locale?: string): Promise<ActionResult> {
  const parsed = devisSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };
  const data = parsed.data;
  if (data.website) return { ok: true, reference: makeReference() }; // bot : on fait semblant

  try {
    const service = data.service
      ? await prisma.service.findUnique({ where: { slug: data.service }, select: { id: true } })
      : null;

    let reference = makeReference();
    // Collision très improbable, mais on retente une fois
    if (await prisma.devisRequest.findUnique({ where: { reference } })) reference = makeReference();

    await prisma.devisRequest.create({
      data: {
        reference,
        name: data.name,
        company: data.company || null,
        email: data.email || null,
        whatsapp: data.whatsapp,
        country: data.country,
        product: data.product,
        quantity: data.quantity || null,
        budget: data.budget || null,
        destination: data.destination || null,
        details: data.details || null,
        locale: cleanLocale(locale),
        qualified: isQualified(data),
        serviceId: service?.id ?? null,
      },
    });
    await prisma.analyticsEvent.create({ data: { type: "devis_submit" } }).catch(() => {});
    return { ok: true, reference };
  } catch (e) {
    console.error("[submitDevis]", e);
    return { ok: false, error: "server" };
  }
}

export async function submitContact(input: ContactInput, locale?: string): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };
  const data = parsed.data;
  if (data.website) return { ok: true };

  try {
    await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        country: data.country,
        message: data.message,
        locale: cleanLocale(locale),
      },
    });
    return { ok: true };
  } catch (e) {
    console.error("[submitContact]", e);
    return { ok: false, error: "server" };
  }
}

export async function subscribeNewsletter(input: NewsletterInput, locale?: string): Promise<ActionResult> {
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };
  if (parsed.data.website) return { ok: true };

  try {
    const email = parsed.data.email.toLowerCase();
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { active: true },
      create: { email, locale: cleanLocale(locale) },
    });
    return { ok: true };
  } catch (e) {
    console.error("[subscribeNewsletter]", e);
    return { ok: false, error: "server" };
  }
}

/** Compte les clics WhatsApp (KPI du dashboard). Ne bloque jamais l'utilisateur. */
export async function trackEvent(type: "whatsapp_click", path?: string, locale?: string) {
  try {
    await prisma.analyticsEvent.create({
      data: { type, path: path?.slice(0, 200), locale: cleanLocale(locale) },
    });
  } catch {
    /* silencieux */
  }
}
