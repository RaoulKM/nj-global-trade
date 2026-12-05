/**
 * Consentement cookies (côté navigateur).
 * Un seul cookie : "nj_consent" (6 mois), qui mémorise vos choix.
 */
export type Consent = { v: 1; analytics: boolean; at: string };

export const CONSENT_COOKIE = "nj_consent";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 182; // ~6 mois
export const OPEN_CONSENT_EVENT = "nj:open-cookies";

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  if (!raw) return null;
  try {
    const value = JSON.parse(decodeURIComponent(raw.slice(CONSENT_COOKIE.length + 1)));
    return value?.v === 1 ? (value as Consent) : null;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean) {
  const value: Consent = { v: 1, analytics, at: new Date().toISOString() };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent("nj:consent", { detail: value }));
  return value;
}

/** Mesure d'audience autorisée ? (refus par défaut tant que rien n'est choisi) */
export const analyticsAllowed = () => readConsent()?.analytics === true;

/** Rouvre le panneau de gestion des cookies (lien du footer, page /cookies) */
export const openConsent = () => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
