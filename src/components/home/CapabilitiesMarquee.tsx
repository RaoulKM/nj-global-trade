import { getTranslations } from "next-intl/server";
import { BrushText } from "@/components/ui/Chinese";

/**
 * Deux bandes qui se croisent, comme des sangles de fret :
 *  - bande or : ce que nous sourçons (polyvalence), en lettres "signalétique"
 *  - bande noire : marquages de conteneurs au pochoir, sens inverse
 * 100 % CSS, en pause au survol, figé en mode léger ou "réduire les animations".
 */
export async function CapabilitiesMarquee() {
  const t = await getTranslations("Capabilities");
  const items = t.raw("items") as string[];
  const codes = ["NJGU 260412·3", "CAN → DLA", "40' HC", "NJGU 118020·6", "FOB GUANGZHOU", "20' DRY", "NJGU 731455·0", "CIF DOUALA"];

  const GoldRow = ({ hidden = false }: { hidden?: boolean }) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center whitespace-nowrap">
          <span className="display px-6 text-3xl text-ink sm:px-10 sm:text-5xl lg:text-6xl">{item}</span>
          <BrushText text={i % 2 ? "贸易" : "丝路"} className="h-6 text-cinnabar-500 sm:h-8" />
        </li>
      ))}
    </ul>
  );

  const CodeRow = () => (
    <ul className="flex shrink-0 items-center" aria-hidden>
      {codes.map((c, i) => (
        <li key={`${c}-${i}`} className="flex items-center whitespace-nowrap">
          <span className="stencil px-6 text-lg text-white/70 sm:px-9 sm:text-2xl">{c}</span>
          <span className="size-2 rotate-45 bg-brand-500" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label={t("label")} className="relative z-10 -my-6 overflow-hidden py-10 sm:-my-8 sm:py-14">
      <p className="sr-only">
        {t("label")} : {items.join(", ")}
      </p>
      {/* bande noire (dessous) */}
      <div className="absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[2.2deg] bg-ink py-3 shadow-xl sm:py-4" aria-hidden>
        <div className="flex w-max animate-marquee-rev">
          <CodeRow />
          <CodeRow />
        </div>
      </div>
      {/* bande or (dessus) */}
      <div className="relative -rotate-[1.6deg] bg-gradient-to-r from-brand-400 via-brand-500 to-brand-400 py-4 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.5)] sm:py-6">
        <div className="group flex w-max animate-marquee hover:[animation-play-state:paused]">
          <GoldRow />
          <GoldRow hidden />
        </div>
      </div>
    </section>
  );
}
