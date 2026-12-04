import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Récupère la bonne version d'un champ bilingue d'un objet Prisma.
 * ex: tr(service, "title", "en") => service.titleEn (ou titleFr si vide)
 */
export function tr<T extends Record<string, unknown>>(
  obj: T,
  field: string,
  locale: string,
): string {
  const suffix = locale === "en" ? "En" : "Fr";
  const value = obj[`${field}${suffix}`];
  const fallback = obj[`${field}Fr`];
  return (typeof value === "string" && value.trim() ? value : fallback ?? "") as string;
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatDate(date: Date | string, locale = "fr") {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}
