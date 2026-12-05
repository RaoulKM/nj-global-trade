import type { ActionResult, ContactInput, DevisInput, NewsletterInput } from "@/lib/validations";

/** Envoi des formulaires publics vers /api/forms/[kind] (côté navigateur). */
async function post(kind: string, input: unknown, locale?: string): Promise<ActionResult> {
  try {
    const res = await fetch(`/api/forms/${kind}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input, locale }),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as ActionResult | null;
    return data ?? { ok: false, error: "server" };
  } catch {
    return { ok: false, error: "server" }; // réseau coupé, etc.
  }
}

export const sendDevis = (input: DevisInput, locale?: string) => post("devis", input, locale);
export const sendContact = (input: ContactInput, locale?: string) => post("contact", input, locale);
export const sendNewsletter = (input: NewsletterInput, locale?: string) => post("newsletter", input, locale);
export function sendTrack(path?: string, locale?: string) {
  const body = JSON.stringify({ input: { path }, locale });
  // sendBeacon : part même si la page change (clic vers WhatsApp)
  if (typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon("/api/forms/track", new Blob([body], { type: "application/json" }));
    return;
  }
  fetch("/api/forms/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}
