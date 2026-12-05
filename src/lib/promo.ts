/**
 * Promotions des formules : ancien prix barré, nouveau prix, % de remise et économie calculés
 * quand les deux prix sont des montants (« 30 000 FCFA » → « 24 000 FCFA »).
 */
type PromoFields = {
  priceFr: string;
  priceEn: string;
  promoPriceFr: string | null;
  promoPriceEn: string | null;
  promoLabelFr: string | null;
  promoLabelEn: string | null;
  promoEndsAt: Date | string | null;
};

export type ActivePromo = {
  oldPrice: string;
  price: string;
  label: string | null;
  percent: number | null; // ex : 20 (pour -20 %)
  saving: string | null; // ex : « 6 000 FCFA »
  endsAt: string | null; // ISO
};

/** « 30 000 FCFA » → 30000 ; « 5 à 15 % » ou « Sur devis » → null */
export function parseAmount(v: string): number | null {
  if (/%/.test(v) || /\d\s*(à|to|-|–)\s*\d/i.test(v)) return null;
  const digits = v.replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function promoIsActive(o: Pick<PromoFields, "promoPriceFr" | "promoEndsAt">, now = Date.now()) {
  if (!o.promoPriceFr?.trim()) return false;
  if (!o.promoEndsAt) return true;
  return new Date(o.promoEndsAt).getTime() > now;
}

export function activePromo(o: PromoFields, locale: string, now = Date.now()): ActivePromo | null {
  if (!promoIsActive(o, now)) return null;
  const en = locale === "en";
  const oldPrice = (en && o.priceEn) || o.priceFr;
  const price = (en && o.promoPriceEn?.trim()) || o.promoPriceFr!;
  const a = parseAmount(o.priceFr);
  const b = parseAmount(o.promoPriceFr!);
  let percent: number | null = null;
  let saving: string | null = null;
  if (a && b && b < a) {
    percent = Math.round(((a - b) / a) * 100);
    const unit = (oldPrice.match(/[^\d\s.,  ]+\s*$/)?.[0] ?? "").trim();
    saving = `${new Intl.NumberFormat(en ? "en-US" : "fr-FR").format(a - b)}${unit ? ` ${unit}` : ""}`;
  }
  return {
    oldPrice,
    price,
    label: (en && o.promoLabelEn?.trim()) || o.promoLabelFr?.trim() || null,
    percent,
    saving,
    endsAt: o.promoEndsAt ? new Date(o.promoEndsAt).toISOString() : null,
  };
}
