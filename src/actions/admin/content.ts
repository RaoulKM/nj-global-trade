"use server";

import { revalidatePath } from "next/cache";
import { HOME_OFFERS_MAX } from "@/lib/offer-categories";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/admin/session";
import { refreshSite } from "@/lib/admin/revalidate";
import { bool, fieldErrors, float, int, opt, slugify, str, type ActionState } from "@/lib/admin/form";

const req = (label: string, max = 300) => z.string().min(1, `${label} : obligatoire`).max(max, `${label} : trop long`);
const imageUrl = (label: string) =>
  z.string().min(1, `${label} : obligatoire`).refine((v) => v.startsWith("/") || v.startsWith("https://"), `${label} : adresse invalide`);

function done(path: string, created: boolean): ActionState {
  refreshSite();
  revalidatePath(`/admin${path}`);
  if (created) redirect(`${path}?cree=1`);
  return { ok: true, message: "Modifications enregistrées. Le site est à jour." };
}

/* ============================ Réalisations ============================ */

const realisationSchema = z.object({
  titleFr: req("Titre FR", 140),
  titleEn: req("Titre EN", 140),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Adresse (slug) : lettres minuscules, chiffres et tirets").min(3, "Adresse (slug) : trop courte"),
  location: req("Lieu", 120),
  excerptFr: z.string().max(300),
  excerptEn: z.string().max(300),
  descriptionFr: z.string().max(10000),
  descriptionEn: z.string().max(10000),
  coverImage: imageUrl("Image principale"),
  serviceId: z.string().nullable(),
  date: z.date({ error: "Date invalide" }),
  featured: z.boolean(),
  published: z.boolean(),
  order: z.number().int(),
});

export async function saveRealisationAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const id = str(fd, "id");
  const titleFr = str(fd, "titleFr");
  const parsed = realisationSchema.safeParse({
    titleFr,
    titleEn: str(fd, "titleEn"),
    slug: slugify(str(fd, "slug") || titleFr),
    location: str(fd, "location"),
    excerptFr: str(fd, "excerptFr"),
    excerptEn: str(fd, "excerptEn"),
    descriptionFr: str(fd, "descriptionFr"),
    descriptionEn: str(fd, "descriptionEn"),
    coverImage: str(fd, "coverImage"),
    serviceId: opt(fd, "serviceId"),
    date: new Date(str(fd, "date") || Date.now()),
    featured: bool(fd, "featured"),
    published: bool(fd, "published"),
    order: int(fd, "order"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const data = parsed.data;

  const clash = await prisma.realisation.findFirst({ where: { slug: data.slug, NOT: id ? { id } : undefined } });
  if (clash) return { errors: { slug: "Adresse (slug) : déjà utilisée par une autre réalisation" } };

  // Galerie : liste d'URL envoyée en JSON par le champ galerie
  let gallery: string[] = [];
  try {
    gallery = (JSON.parse(str(fd, "gallery") || "[]") as string[]).filter((u) => u.startsWith("/") || u.startsWith("https://")).slice(0, 12);
  } catch {
    /* galerie illisible : ignorée */
  }

  const saved = id
    ? await prisma.realisation.update({ where: { id }, data })
    : await prisma.realisation.create({ data });
  await prisma.$transaction([
    prisma.realisationImage.deleteMany({ where: { realisationId: saved.id } }),
    prisma.realisationImage.createMany({ data: gallery.map((url, i) => ({ url, order: i, realisationId: saved.id, alt: data.titleFr })) }),
  ]);
  return done(`/realisations/${saved.id}`, !id);
}

export async function deleteRealisationAction(fd: FormData) {
  await requireUser();
  await prisma.realisation.delete({ where: { id: str(fd, "id") } });
  refreshSite();
  redirect("/realisations?supprime=1");
}

/* ============================ Services ============================ */

const serviceSchema = z.object({
  titleFr: req("Titre FR", 80),
  titleEn: req("Titre EN", 80),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Adresse (slug) : lettres minuscules, chiffres et tirets").min(3, "Adresse (slug) : trop courte"),
  shortFr: req("Phrase courte FR", 240),
  shortEn: req("Phrase courte EN", 240),
  contentFr: z.string().max(20000),
  contentEn: z.string().max(20000),
  icon: z.string().min(1),
  status: z.enum(["ACTIVE", "DEVELOPING", "FUTURE"]),
  hasPage: z.boolean(),
  image: z.string().nullable(),
  order: z.number().int(),
  published: z.boolean(),
});

export async function saveServiceAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const id = str(fd, "id");
  const parsed = serviceSchema.safeParse({
    titleFr: str(fd, "titleFr"),
    titleEn: str(fd, "titleEn"),
    slug: slugify(str(fd, "slug") || str(fd, "titleFr")),
    shortFr: str(fd, "shortFr"),
    shortEn: str(fd, "shortEn"),
    contentFr: str(fd, "contentFr"),
    contentEn: str(fd, "contentEn"),
    icon: str(fd, "icon") || "package",
    status: str(fd, "status"),
    hasPage: bool(fd, "hasPage"),
    image: opt(fd, "image"),
    order: int(fd, "order"),
    published: bool(fd, "published"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const clash = await prisma.service.findFirst({ where: { slug: parsed.data.slug, NOT: id ? { id } : undefined } });
  if (clash) return { errors: { slug: "Adresse (slug) : déjà utilisée par un autre service" } };
  const saved = id ? await prisma.service.update({ where: { id }, data: parsed.data }) : await prisma.service.create({ data: parsed.data });
  return done(`/services/${saved.id}`, !id);
}

export async function deleteServiceAction(fd: FormData) {
  await requireUser("ADMIN");
  await prisma.service.delete({ where: { id: str(fd, "id") } });
  refreshSite();
  redirect("/services?supprime=1");
}

/* ============================ Processus (7 étapes) ============================ */

export async function saveProcessAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const ids = fd.getAll("id").map(String);
  const errors: Record<string, string> = {};
  const rows = ids.map((id, i) => {
    const r = {
      id,
      titleFr: str(fd, `title_${id}Fr`),
      titleEn: str(fd, `title_${id}En`),
      descriptionFr: str(fd, `description_${id}Fr`),
      descriptionEn: str(fd, `description_${id}En`),
    };
    for (const [k, v] of Object.entries(r)) if (!v) errors[`${k}_${id}`] = `Étape ${i + 1} : ${k.startsWith("title") ? "titre" : "description"} ${k.endsWith("Fr") ? "FR" : "EN"} obligatoire`;
    return r;
  });
  if (Object.keys(errors).length) return { errors };
  await prisma.$transaction(rows.map(({ id, ...data }) => prisma.processStep.update({ where: { id }, data })));
  return done("/processus", false);
}

/* ============================ FAQ ============================ */

const faqSchema = z.object({
  questionFr: req("Question FR", 300),
  questionEn: req("Question EN", 300),
  answerFr: req("Réponse FR", 5000),
  answerEn: req("Réponse EN", 5000),
  order: z.number().int(),
  published: z.boolean(),
});

export async function saveFaqAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const id = str(fd, "id");
  const parsed = faqSchema.safeParse({
    questionFr: str(fd, "questionFr"),
    questionEn: str(fd, "questionEn"),
    answerFr: str(fd, "answerFr"),
    answerEn: str(fd, "answerEn"),
    order: int(fd, "order"),
    published: bool(fd, "published"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const saved = id ? await prisma.faq.update({ where: { id }, data: parsed.data }) : await prisma.faq.create({ data: parsed.data });
  return done(`/faq/${saved.id}`, !id);
}

export async function deleteFaqAction(fd: FormData) {
  await requireUser();
  await prisma.faq.delete({ where: { id: str(fd, "id") } });
  refreshSite();
  redirect("/faq?supprime=1");
}

/* ============================ Bureaux ============================ */

const officeSchema = z.object({
  city: req("Ville", 80),
  country: req("Pays FR", 80),
  countryEn: req("Pays EN", 80),
  address: req("Adresse", 500),
  phone: z.string().nullable(),
  whatsapp: z.string().nullable(),
  timezone: z.string().nullable(),
  latitude: z.number().min(-90, "Latitude invalide").max(90, "Latitude invalide").nullable(),
  longitude: z.number().min(-180, "Longitude invalide").max(180, "Longitude invalide").nullable(),
  isMain: z.boolean(),
  order: z.number().int(),
  published: z.boolean(),
});

export async function saveOfficeAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const id = str(fd, "id");
  const parsed = officeSchema.safeParse({
    city: str(fd, "city"),
    country: str(fd, "country"),
    countryEn: str(fd, "countryEn"),
    address: str(fd, "address"),
    phone: opt(fd, "phone"),
    whatsapp: opt(fd, "whatsapp"),
    timezone: opt(fd, "timezone"),
    latitude: float(fd, "latitude"),
    longitude: float(fd, "longitude"),
    isMain: bool(fd, "isMain"),
    order: int(fd, "order"),
    published: bool(fd, "published"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const saved = await prisma.$transaction(async (tx) => {
    // Un seul bureau principal
    if (parsed.data.isMain) await tx.office.updateMany({ where: { isMain: true, NOT: id ? { id } : undefined }, data: { isMain: false } });
    return id ? tx.office.update({ where: { id }, data: parsed.data }) : tx.office.create({ data: parsed.data });
  });
  return done(`/bureaux/${saved.id}`, !id);
}

export async function deleteOfficeAction(fd: FormData) {
  await requireUser();
  await prisma.office.delete({ where: { id: str(fd, "id") } });
  refreshSite();
  redirect("/bureaux?supprime=1");
}

/* ============================ Zones de livraison (globe) ============================ */

const zoneSchema = z.object({
  countryFr: req("Pays FR", 80),
  countryEn: req("Pays EN", 80),
  code: z.string().regex(/^([A-Z]{2})?$/, "Drapeau : code pays invalide"),
  city: z.string().max(80),
  latitude: z.number({ error: "Latitude : obligatoire" }).min(-90, "Latitude invalide").max(90, "Latitude invalide"),
  longitude: z.number({ error: "Longitude : obligatoire" }).min(-180, "Longitude invalide").max(180, "Longitude invalide"),
  isHub: z.boolean(),
  order: z.number().int(),
  published: z.boolean(),
});

export async function saveZoneAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const id = str(fd, "id");
  const parsed = zoneSchema.safeParse({
    countryFr: str(fd, "countryFr"),
    countryEn: str(fd, "countryEn"),
    code: str(fd, "code").toUpperCase(),
    city: str(fd, "city"),
    latitude: float(fd, "latitude") ?? undefined,
    longitude: float(fd, "longitude") ?? undefined,
    isHub: bool(fd, "isHub"),
    order: int(fd, "order"),
    published: bool(fd, "published"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const saved = await prisma.$transaction(async (tx) => {
    // Un seul point de départ des routes
    if (parsed.data.isHub) await tx.deliveryZone.updateMany({ where: { isHub: true, NOT: id ? { id } : undefined }, data: { isHub: false } });
    return id ? tx.deliveryZone.update({ where: { id }, data: parsed.data }) : tx.deliveryZone.create({ data: parsed.data });
  });
  return done(`/zones/${saved.id}`, !id);
}

export async function deleteZoneAction(fd: FormData) {
  await requireUser();
  await prisma.deliveryZone.delete({ where: { id: str(fd, "id") } });
  refreshSite();
  redirect("/zones?supprime=1");
}

/* ============================ Paramètres ============================ */

const urlOrNull = (label: string) =>
  z.string().nullable().refine((v) => !v || /^https?:\/\//.test(v), `${label} : l'adresse doit commencer par https://`);

const settingsSchema = z.object({
  siteName: req("Nom du site", 80),
  email: z.email("Email de contact invalide"),
  phone: req("Téléphone", 40),
  whatsapp: z.string().regex(/^\d{8,15}$/, "WhatsApp : chiffres uniquement, indicatif compris (ex: 8615751409020)"),
  hoursFr: req("Horaires FR", 120),
  hoursEn: req("Horaires EN", 120),
  notifyEmail: z.email("Email des notifications invalide"),
  facebook: urlOrNull("Facebook"),
  instagram: urlOrNull("Instagram"),
  linkedin: urlOrNull("LinkedIn"),
  tiktok: urlOrNull("TikTok"),
  youtube: urlOrNull("YouTube"),
  wechat: z.string().max(60).nullable(),
  wechatQr: z.string().nullable(),
});

export async function saveSettingsAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser("ADMIN");
  const parsed = settingsSchema.safeParse({
    siteName: str(fd, "siteName"),
    email: str(fd, "email"),
    phone: str(fd, "phone"),
    whatsapp: str(fd, "whatsapp").replace(/\D/g, ""),
    hoursFr: str(fd, "hoursFr"),
    hoursEn: str(fd, "hoursEn"),
    notifyEmail: str(fd, "notifyEmail"),
    facebook: opt(fd, "facebook"),
    instagram: opt(fd, "instagram"),
    linkedin: opt(fd, "linkedin"),
    tiktok: opt(fd, "tiktok"),
    youtube: opt(fd, "youtube"),
    wechat: opt(fd, "wechat"),
    wechatQr: opt(fd, "wechatQr"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  await prisma.siteSettings.upsert({ where: { id: "default" }, update: parsed.data, create: { id: "default", ...parsed.data } });
  return done("/parametres", false);
}

/* ============================ Formules & tarifs ============================ */

const lines = (fd: FormData, k: string) =>
  str(fd, k)
    .split("\n")
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 12);

const offerSchema = z.object({
  slug: z.string().min(1).max(80),
  icon: z.string().max(40),
  titleFr: req("Nom FR", 80),
  titleEn: req("Nom EN", 80),
  descFr: z.string().max(400, "Description FR : trop longue"),
  descEn: z.string().max(400, "Description EN : trop longue"),
  featuresFr: z.array(z.string().max(160, "Un point inclus FR est trop long")),
  featuresEn: z.array(z.string().max(160, "Un point inclus EN est trop long")),
  priceFr: req("Prix FR", 40),
  priceEn: req("Prix EN", 40),
  priceNoteFr: z.string().max(80).nullable(),
  priceNoteEn: z.string().max(80).nullable(),
  durationFr: z.string().max(60).nullable(),
  durationEn: z.string().max(60).nullable(),
  badgeFr: z.string().max(30).nullable(),
  badgeEn: z.string().max(30).nullable(),
  promoPriceFr: z.string().max(40).nullable(),
  promoPriceEn: z.string().max(40).nullable(),
  promoLabelFr: z.string().max(60).nullable(),
  promoLabelEn: z.string().max(60).nullable(),
  promoEndsAt: z.date().nullable(),
  highlighted: z.boolean(),
  category: z.string().max(40),
  showOnHome: z.boolean(),
  order: z.number().int(),
  published: z.boolean(),
});

/** « 2026-12-31 » (champ date) → fin de journée, heure de Douala (UTC+1) */
function endOfDayDouala(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  return new Date(`${v}T23:59:59+01:00`);
}

export async function saveOfferAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const id = str(fd, "id");
  const parsed = offerSchema.safeParse({
    slug: slugify(str(fd, "slug") || str(fd, "titleFr")),
    icon: str(fd, "icon") || "sparkles",
    titleFr: str(fd, "titleFr"),
    titleEn: str(fd, "titleEn"),
    descFr: str(fd, "descFr"),
    descEn: str(fd, "descEn"),
    featuresFr: lines(fd, "featuresFr"),
    featuresEn: lines(fd, "featuresEn"),
    priceFr: str(fd, "priceFr"),
    priceEn: str(fd, "priceEn"),
    priceNoteFr: opt(fd, "priceNoteFr"),
    priceNoteEn: opt(fd, "priceNoteEn"),
    durationFr: opt(fd, "durationFr"),
    durationEn: opt(fd, "durationEn"),
    badgeFr: opt(fd, "badgeFr"),
    badgeEn: opt(fd, "badgeEn"),
    promoPriceFr: bool(fd, "promoOn") ? opt(fd, "promoPriceFr") : null,
    promoPriceEn: bool(fd, "promoOn") ? opt(fd, "promoPriceEn") : null,
    promoLabelFr: bool(fd, "promoOn") ? opt(fd, "promoLabelFr") : null,
    promoLabelEn: bool(fd, "promoOn") ? opt(fd, "promoLabelEn") : null,
    promoEndsAt: bool(fd, "promoOn") ? endOfDayDouala(str(fd, "promoEndsAt")) : null,
    highlighted: bool(fd, "highlighted"),
    category: str(fd, "category"),
    showOnHome: bool(fd, "showOnHome"),
    order: int(fd, "order"),
    published: bool(fd, "published"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  // Accueil : 3 formules maximum
  if (parsed.data.showOnHome && parsed.data.published) {
    const others = await prisma.offer.count({ where: { showOnHome: true, published: true, ...(id && { NOT: { id } }) } });
    if (others >= HOME_OFFERS_MAX)
      return { errors: { showOnHome: `L'accueil affiche déjà ${HOME_OFFERS_MAX} formules : décochez d'abord « Afficher sur l'accueil » sur une autre formule.` } };
  }
  if (bool(fd, "promoOn") && !parsed.data.promoPriceFr) return { errors: { promoPriceFr: "Promotion : indiquez le nouveau prix (FR)" } };
  if (parsed.data.promoEndsAt && parsed.data.promoEndsAt.getTime() < Date.now()) return { errors: { promoEndsAt: "Promotion : la date de fin est déjà passée" } };
  const clash = await prisma.offer.findFirst({ where: { slug: parsed.data.slug, ...(id && { NOT: { id } }) } });
  if (clash) return { error: "Une autre formule porte déjà ce nom : changez le nom ou l'identifiant." };
  const saved = id
    ? await prisma.offer.update({ where: { id }, data: parsed.data })
    : await prisma.offer.create({ data: parsed.data });
  return done(`/tarifs/${saved.id}`, !id);
}

export async function deleteOfferAction(fd: FormData) {
  await requireUser();
  await prisma.offer.delete({ where: { id: str(fd, "id") } });
  refreshSite();
  redirect("/tarifs?supprime=1");
}
