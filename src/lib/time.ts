/** Fuseaux horaires des bureaux (sans dépendance externe) */

const COUNTRY_TZ: Record<string, string> = {
  china: "Asia/Shanghai",
  cameroon: "Africa/Douala",
};

/** Fuseau d'un bureau : champ timezone, sinon déduit du pays */
export function officeTimezone(o: { timezone?: string | null; countryEn: string }) {
  return o.timezone || COUNTRY_TZ[o.countryEn.trim().toLowerCase()] || null;
}

/** Décalage UTC en minutes pour un fuseau, à une date donnée */
export function utcOffsetMinutes(timeZone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" }).formatToParts(date);
  const label = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const m = label.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!m) return 0;
  const sign = m[1] === "-" ? -1 : 1;
  return sign * (Number(m[2]) * 60 + Number(m[3] ?? 0));
}

/** "UTC+8", "UTC+1" */
export function utcLabel(timeZone: string) {
  const min = utcOffsetMinutes(timeZone);
  const h = Math.trunc(min / 60);
  const rest = Math.abs(min % 60);
  return `UTC${h >= 0 ? "+" : "-"}${Math.abs(h)}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
}

/** Continent d'un fuseau IANA ("Asia/Shanghai" → "Asia") */
export const continentOf = (tz: string) => tz.split("/")[0];
