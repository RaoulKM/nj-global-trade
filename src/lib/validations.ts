import { z } from "zod";

/**
 * Schémas partagés client (react-hook-form) + serveur (server actions).
 * Les messages d'erreur sont des CLÉS traduites côté client : t(`Validation.${msg}`)
 */
// "Obligatoire" est vérifié AVANT la longueur : un champ vide affiche toujours "Ce champ est obligatoire"
const required = (min = 1) =>
  min > 1
    ? z.string().trim().min(1, { error: "required" }).min(min, { error: "min" })
    : z.string().trim().min(1, { error: "required" });
const optional = z.string().trim().max(2000).optional().or(z.literal(""));

export const contactSchema = z.object({
  name: required(2).max(120),
  email: z.string().trim().min(1, { error: "required" }).pipe(z.email({ error: "email" })),
  phone: optional,
  country: required(),
  message: required(10).max(5000),
  // Anti-spam : champ caché, doit rester vide
  website: z.string().max(0).optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const devisSchema = z.object({
  name: required(2).max(120),
  company: optional,
  // Cahier des charges §2.5 : seuls nom, WhatsApp, pays et besoin sont obligatoires
  email: z.email({ error: "email" }).optional().or(z.literal("")),
  whatsapp: required(6).max(30),
  country: required(),
  service: optional, // slug du service
  product: required(3).max(500),
  quantity: optional,
  budget: optional,
  destination: optional,
  details: optional,
  website: z.string().max(0).optional(),
});
export type DevisInput = z.infer<typeof devisSchema>;

export const newsletterSchema = z.object({
  email: z.email({ error: "email" }),
  website: z.string().max(0).optional(),
});
export type NewsletterInput = z.infer<typeof newsletterSchema>;

export type ActionResult =
  | { ok: true; reference?: string }
  | { ok: false; error: "validation" | "server" };
