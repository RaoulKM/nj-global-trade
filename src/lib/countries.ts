/**
 * Liste des pays (codes ISO 3166-1 alpha-2).
 * Les noms sont générés dans la langue du visiteur via Intl.DisplayNames,
 * donc pas de traduction à maintenir.
 */

// Pays prioritaires (cible : Afrique francophone + diaspora + Chine)
export const PRIORITY_COUNTRIES = ["CM", "CI", "GA", "GN", "SN", "CG", "CD", "BJ", "TG", "BF", "ML", "NE", "TD", "CF", "GQ", "FR", "BE", "CH", "CA", "US", "GB", "DE", "CN"];

const ALL = "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW".split(" ");

export type CountryOption = { code: string; name: string };

export function getCountries(locale: string): { priority: CountryOption[]; others: CountryOption[] } {
  const dn = new Intl.DisplayNames([locale === "en" ? "en" : "fr"], { type: "region" });
  const name = (code: string) => dn.of(code) ?? code;
  const collator = new Intl.Collator(locale);

  const priority = PRIORITY_COUNTRIES.map((code) => ({ code, name: name(code) }));
  const others = ALL.filter((c) => !PRIORITY_COUNTRIES.includes(c))
    .map((code) => ({ code, name: name(code) }))
    .sort((a, b) => collator.compare(a.name, b.name));

  return { priority, others };
}

export function countryName(code: string, locale = "fr") {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}
