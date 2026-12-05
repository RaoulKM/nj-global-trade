"use server";

/**
 * Conservé pour compatibilité : les formulaires publics passent désormais par
 * /api/forms/[kind] (voir src/lib/post-form.ts), qui ne dépend pas du build.
 */
import * as forms from "@/lib/public-forms";
import type { ContactInput, DevisInput, NewsletterInput } from "@/lib/validations";

export async function submitDevis(input: DevisInput, locale?: string) {
  return forms.submitDevis(input, locale);
}
export async function submitContact(input: ContactInput, locale?: string) {
  return forms.submitContact(input, locale);
}
export async function subscribeNewsletter(input: NewsletterInput, locale?: string) {
  return forms.subscribeNewsletter(input, locale);
}
export async function trackEvent(type: "whatsapp_click", path?: string, locale?: string) {
  return forms.trackEvent(type, path, locale);
}
