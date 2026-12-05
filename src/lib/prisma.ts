import { PrismaClient } from "@prisma/client";

/**
 * Pendant "next build", Next génère toutes les pages en parallèle (plusieurs processus).
 * Avec le réglage par défaut, chaque processus ouvre jusqu'à ~13 connexions : la base est
 * vite saturée et les requêtes expirent. Pendant le build on limite donc chaque processus
 * à 2 connexions et on accepte d'attendre plus longtemps qu'une connexion se libère.
 * On passe aussi par la connexion directe (DIRECT_URL) : plus fiable que le "pooler" Neon
 * quand beaucoup de connexions s'ouvrent en même temps depuis un poste éloigné.
 */
const IS_BUILD = process.env.NEXT_PHASE === "phase-production-build";

function datasourceUrl() {
  if (!IS_BUILD) return undefined;
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url) return undefined;
  const extra = ["connection_limit=2", "pool_timeout=60"].filter((p) => !url.includes(p.split("=")[0]));
  return extra.length ? `${url}${url.includes("?") ? "&" : "?"}${extra.join("&")}` : url;
}

// Évite de recréer un client à chaque hot-reload en développement
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: datasourceUrl(),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
