import { getLocale, getTranslations } from "next-intl/server";
import { CountUp, Reveal, Stagger, StaggerItem, mark } from "@/components/motion";
import { getDeliveryZones, getOffices, getProcessSteps, getServices } from "@/lib/data";
import { DeliveryGlobe } from "./DeliveryGlobe";
import { officeTimezone, utcLabel, utcOffsetMinutes } from "@/lib/time";
import { LocalClock } from "./LocalClock";
import { Flag, hasFlag } from "@/components/ui/Flag";

type Side = { country: string; cities: string[]; timezone: string | null };

/**
 * "Tous connectés à travers le monde" (maquette) + présence réelle :
 *  - chiffres clés calculés depuis la base (bureaux, continents, pôles, étapes)
 *  - route Chine → Afrique animée en SVG (SMIL : fonctionne sans JavaScript)
 *  - heure locale en direct de chaque côté
 */
export async function WorldSection() {
  const [t, locale, offices, services, steps, zones] = await Promise.all([
    getTranslations("World"),
    getLocale(),
    getOffices(),
    getServices(),
    getProcessSteps(),
    getDeliveryZones(),
  ]);

  // Globe : hub (départ des routes) + destinations, libellés dans la langue courante
  const zoneLabel = (z: (typeof zones)[number]) => (locale === "en" ? z.countryEn : z.countryFr);
  const hubZone = zones.find((z) => z.isHub) ?? zones[0];
  const destinations = zones.filter((z) => z !== hubZone);
  const hub = hubZone && { id: hubZone.id, label: hubZone.city || zoneLabel(hubZone), lat: hubZone.latitude, lng: hubZone.longitude };
  const globeZones = destinations.map((z) => ({ id: z.id, label: zoneLabel(z), lat: z.latitude, lng: z.longitude }));
  const flagZones = destinations.map((z) => ({ id: z.id, label: zoneLabel(z), code: z.code }));
  const destList = new Intl.ListFormat(locale, { type: "conjunction" }).format(globeZones.map((z) => z.label));

  // Regroupe les bureaux par pays, dans l'ordre d'affichage
  const sides: Side[] = [];
  for (const o of offices) {
    const country = locale === "en" ? o.countryEn : o.country;
    const tz = officeTimezone(o);
    const side = sides.find((s) => s.country === country);
    if (side) side.cities.push(o.city);
    else sides.push({ country, cities: [o.city], timezone: tz });
  }

  const from = sides[0];
  const to = sides[sides.length - 1];
  const diffHours =
    from?.timezone && to?.timezone && from !== to
      ? Math.round(Math.abs(utcOffsetMinutes(from.timezone) - utcOffsetMinutes(to.timezone)) / 60)
      : null;

  const facts = [
    { value: offices.length, label: t("factOffices") },
    { value: destinations.length, label: t("factCountries") },
    { value: services.length, label: t("factServices") },
    { value: steps.length, label: t("factSteps") },
  ].filter((f) => f.value > 0);

  const route = "M70 150 C 320 -30, 680 -30, 930 150";

  return (
    <section className="tone-dark grain relative overflow-hidden bg-ink py-24 sm:py-32" aria-labelledby="world-title">
      <div className="container-site relative z-10">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-14 lg:grid-cols-2">
          <div>
            <Reveal>
              <p className="eyebrow">{t("eyebrow")}</p>
              <h2 id="world-title" className="display mt-6 text-[2.6rem] leading-[0.95] text-white sm:text-6xl lg:text-7xl">
                {t.rich("title", { m: mark })}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-8 text-2xl font-bold leading-snug text-white sm:text-3xl">{t("text")}</p>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-md text-xl leading-relaxed text-white/80 sm:text-2xl">{t("sub")}</p>
            </Reveal>

            {/* Chiffres clés (calculés, jamais inventés) */}
            <Stagger className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10">
              {facts.map((f) => (
                <StaggerItem key={f.label} className="bg-ink p-5 sm:p-6">
                  <p className="stencil text-5xl text-gold sm:text-6xl">
                    <CountUp value={f.value} />
                  </p>
                  <p className="mt-1 text-sm font-medium uppercase tracking-wider text-white/75">{f.label}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <Reveal scale={0.85} direction="none" className="relative mx-auto w-full min-w-0 max-w-xl">
            {hub && (
              <DeliveryGlobe
                hub={hub}
                zones={globeZones}
                label={t("globeLabel", { hub: hub.label, list: destList })}
              />
            )}
            <p className="mt-2 text-center text-xs text-white/60 [@media(pointer:coarse)]:hidden">{t("globeHint")}</p>

            {/* Zones desservies (lisibles sans le globe, mises à jour depuis le dashboard) */}
            {globeZones.length > 0 && (
              <div className="mt-6">
                <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-brand-500">{t("zonesTitle")}</p>
                {/* Drapeaux qui défilent en continu (pause au survol ; immobiles si l'utilisateur limite les animations) */}
                <p className="sr-only">{flagZones.map((z) => z.label).join(", ")}</p>
                <div className="group relative mt-4 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]" aria-hidden>
                  <div
                    className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center"
                    style={{ animationDuration: `${Math.max(18, flagZones.length * 2.4)}s` }}
                  >
                    {[0, 1].map((copy) => (
                      <ul key={copy} className={`flex shrink-0 items-center gap-3 pr-3 ${copy ? "motion-reduce:hidden" : "motion-reduce:flex-wrap motion-reduce:justify-center"}`}>
                        {flagZones.map((z) => (
                          <li key={`${copy}-${z.id}`} className="shrink-0">
                            {hasFlag(z.code) ? (
                              <Flag code={z.code} label={z.label} className="h-8 w-[2.7rem] sm:h-9 sm:w-12" />
                            ) : (
                              <span className="flex h-8 items-center whitespace-nowrap rounded-full border border-white/15 bg-white/[0.04] px-3 text-sm text-white/85 sm:h-9">
                                {z.label}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Reveal>
        </div>

        {/* Route Chine → Afrique */}
        {from && to && from !== to && (
          <Reveal className="mt-20">
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-10">
              <div className="mx-auto max-w-2xl text-center">
                <h3 className="display text-4xl text-white sm:text-5xl">{t("routeTitle")}</h3>
                <p className="mt-3 text-white/75">{t("routeText")}</p>
              </div>

              <div className="mt-10 grid items-center gap-6 md:grid-cols-[1fr_2fr_1fr]">
                <OfficeSide side={from} locale={locale} label={t("localTime")} />

                <div className="relative order-first md:order-none">
                  <svg viewBox="0 0 1000 170" className="w-full" fill="none" aria-hidden>
                    <path d={route} stroke="rgb(255 255 255 / 0.12)" strokeWidth="3" />
                    <path d={route} stroke="#e2412e" strokeWidth="3" className="route-dash" strokeLinecap="round" />
                    <circle cx="70" cy="150" r="9" fill="#f7ca0f" />
                    <circle cx="70" cy="150" r="18" fill="#f7ca0f" opacity="0.25">
                      <animate attributeName="r" values="12;26;12" dur="2.4s" repeatCount="indefinite" />
                    </circle>
                    <circle cx="930" cy="150" r="9" fill="#f7ca0f" />
                    <circle cx="930" cy="150" r="18" fill="#f7ca0f" opacity="0.25">
                      <animate attributeName="r" values="12;26;12" dur="2.4s" begin="1.2s" repeatCount="indefinite" />
                    </circle>
                    {/* Avion qui suit la route */}
                    <g className="route-traveler">
                      <path d="M-14 0 L10 -2 L16 0 L10 2 Z M-2 -1 L-8 -12 L-3 -12 L6 -1 Z M-2 1 L-8 12 L-3 12 L6 1 Z M-14 -1 L-17 -6 L-14 -6 L-10 -1 Z M-14 1 L-17 6 L-14 6 L-10 1 Z" fill="#fff" />
                      <animateMotion dur="7s" repeatCount="indefinite" rotate="auto" path={route} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" />
                    </g>
                  </svg>
                  {diffHours !== null && (
                    <p className="absolute inset-x-0 top-[38%] text-center text-sm font-semibold text-brand-500">
                      {diffHours === 0 ? t("sameTime") : t("timeDiff", { hours: diffHours })}
                    </p>
                  )}
                </div>

                <OfficeSide side={to} locale={locale} label={t("localTime")} align="right" />
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

function OfficeSide({ side, locale, label, align = "left" }: { side: Side; locale: string; label: string; align?: "left" | "right" }) {
  return (
    <div className={align === "right" ? "md:text-right" : ""}>
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-500">{side.country}</p>
      <p className="display mt-2 text-3xl text-white">{side.cities.join(" · ")}</p>
      {side.timezone && (
        <p className="mt-3 text-white/75">
          <span className="sr-only">{label} : </span>
          <LocalClock timeZone={side.timezone} locale={locale} className="font-mono text-2xl font-bold text-white" />
          <span className="ml-2 text-sm">{utcLabel(side.timezone)}</span>
        </p>
      )}
    </div>
  );
}
