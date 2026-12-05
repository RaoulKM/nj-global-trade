import "server-only";
import { cache } from "react";
import { prisma } from "./prisma";
import {
  defaultDeliveryZones,
  defaultFaqs,
  defaultOffices,
  defaultOffers,
  defaultProcessSteps,
  defaultRealisations,
  defaultServices,
  defaultSettings,
  demoRealisations,
} from "@/content/defaults";

/**
 * Accès aux données du site public.
 * - cache() : une seule requête par rendu, même si plusieurs composants appellent la fonction
 * - safe()  : si la base est injoignable, on affiche le contenu par défaut
 *             au lieu d'une page d'erreur (le problème est loggé côté serveur).
 *   ⚠ Une base VIDE renvoie bien une liste vide : la fallback ne sert qu'en cas d'erreur.
 */
async function query<T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (error) {
    console.error(`[data] ${label} — base injoignable, contenu par défaut utilisé.`, error instanceof Error ? error.message.split("\n")[0] : error);
    return fallback;
  }
}

/**
 * En développement, chaque page est rendue à chaque visite : sans cache, chaque clic
 * déclenche plusieurs allers-retours vers Neon (souvent 200 ms à 2 s chacun, plus le réveil
 * de la base). On garde donc les résultats 30 s en mémoire → navigation quasi instantanée.
 * Pendant le build, même principe (5 min) : chaque donnée n'est lue qu'une fois par processus.
 * En production, les pages sont statiques (ISR) : la base n'est interrogée qu'à la régénération.
 */
// Aussi pendant le build : les mêmes données (paramètres, services…) servent à des dizaines de pages
const DEV_TTL =
  process.env.NODE_ENV === "development" ? 30_000 : process.env.NEXT_PHASE === "phase-production-build" ? 300_000 : 0;
const store = (globalThis as unknown as { __njData?: Map<string, { at: number; value: Promise<unknown> }> }).__njData ??= new Map();

function safe<T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> {
  if (!DEV_TTL) return query(label, run, fallback);
  const hit = store.get(label);
  if (hit && Date.now() - hit.at < DEV_TTL) return hit.value as Promise<T>;
  const value = query(label, run, fallback);
  store.set(label, { at: Date.now(), value });
  return value;
}

const now = new Date(0);

export const getSettings = cache(() =>
  safe(
    "settings",
    async () => (await prisma.siteSettings.findUnique({ where: { id: "default" } })) ?? { ...defaultSettings, updatedAt: now },
    { ...defaultSettings, updatedAt: now },
  ),
);

export const getOffices = cache(() =>
  safe(
    "offices",
    () => prisma.office.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
    defaultOffices.map((o, i) => ({ ...o, id: `office-${i}`, published: true })),
  ),
);

const fallbackServices = defaultServices.map((s, i) => ({
  ...s,
  id: `service-${i}`,
  published: true,
  createdAt: now,
  updatedAt: now,
}));

export const getServices = cache(() =>
  safe(
    "services",
    () => prisma.service.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
    fallbackServices,
  ),
);

export const getServiceBySlug = cache((slug: string) =>
  safe(
    `service:${slug}`,
    () => prisma.service.findFirst({ where: { slug, published: true } }),
    fallbackServices.find((s) => s.slug === slug) ?? null,
  ),
);

export const getOffers = cache(() =>
  safe(
    "offers",
    () => prisma.offer.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
    defaultOffers.map((o, i) => ({
      ...o,
      promoPriceFr: null as string | null,
      promoPriceEn: null as string | null,
      promoLabelFr: null as string | null,
      promoLabelEn: null as string | null,
      promoEndsAt: null as Date | null,
      id: `offer-${i}`,
      published: true,
      createdAt: now,
      updatedAt: now,
    })),
  ),
);

export const getProcessSteps = cache(() =>
  safe(
    "process",
    () => prisma.processStep.findMany({ orderBy: { number: "asc" } }),
    defaultProcessSteps.map((s) => ({ ...s, id: `step-${s.number}` })),
  ),
);

export const getFaqs = cache(() =>
  safe(
    "faqs",
    () => prisma.faq.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
    defaultFaqs.map((f, i) => ({ ...f, id: `faq-${i}`, published: true, createdAt: now, updatedAt: now })),
  ),
);

// Hors production (base injoignable), on montre aussi les exemples de démonstration
const fallbackRealisationsSource =
  process.env.NODE_ENV === "production" ? defaultRealisations : [...defaultRealisations, ...demoRealisations];

const fallbackRealisations = fallbackRealisationsSource.map(({ serviceSlug, ...r }, i) => ({
  ...r,
  id: `real-${i}`,
  date: now,
  published: true,
  createdAt: now,
  updatedAt: now,
  serviceId: null as string | null,
  service: fallbackServices.find((s) => s.slug === serviceSlug) ?? null,
  images: [] as { id: string; url: string; alt: string; order: number; realisationId: string }[],
}));

export const getRealisations = cache((opts?: { featured?: boolean; take?: number }) =>
  safe(
    `realisations:${opts?.featured ? "f" : "all"}:${opts?.take ?? ""}`,
    () =>
      prisma.realisation.findMany({
        where: { published: true, ...(opts?.featured ? { featured: true } : {}) },
        orderBy: [{ order: "asc" }, { date: "desc" }],
        take: opts?.take,
        include: { service: true, images: { orderBy: { order: "asc" } } },
      }),
    fallbackRealisations,
  ),
);

export const getRealisationBySlug = cache((slug: string) =>
  safe(
    `realisation:${slug}`,
    () =>
      prisma.realisation.findFirst({
        where: { slug, published: true },
        include: { service: true, images: { orderBy: { order: "asc" } } },
      }),
    fallbackRealisations.find((r) => r.slug === slug) ?? null,
  ),
);

export const getDeliveryZones = cache(() =>
  safe(
    "zones",
    () => prisma.deliveryZone.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
    defaultDeliveryZones.map((z, i) => ({ ...z, id: `zone-${i}`, published: true, createdAt: now, updatedAt: now })),
  ),
);

export type SiteSettingsData = Awaited<ReturnType<typeof getSettings>>;
export type ServiceData = Awaited<ReturnType<typeof getServices>>[number];
export type RealisationData = Awaited<ReturnType<typeof getRealisations>>[number];
export type ProcessStepData = Awaited<ReturnType<typeof getProcessSteps>>[number];
export type FaqData = Awaited<ReturnType<typeof getFaqs>>[number];
export type OfficeData = Awaited<ReturnType<typeof getOffices>>[number];
export type DeliveryZoneData = Awaited<ReturnType<typeof getDeliveryZones>>[number];
export type OfferData = Awaited<ReturnType<typeof getOffers>>[number];
