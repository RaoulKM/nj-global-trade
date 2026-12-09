import { ArrowRight, Building2, Download, Globe, Languages, Timer, Wallet } from "lucide-react";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { Reveal, mark } from "@/components/motion";
import { BrushText } from "@/components/ui/Chinese";
import { HK, HK_PAGE, HK_PDF, hk } from "@/content/hong-kong";

/** « Votre société à <m>Hong Kong</m> » → mot surligné comme les autres titres du site */
export function withMark(text: string): ReactNode {
  const parts = text.split(/<m>(.*?)<\/m>/);
  return parts.map((p, i) => (i % 2 === 1 ? <span key={i}>{mark(p)}</span> : p));
}

/**
 * Bandeau de mise en avant de l'offre « Société à Hong Kong »
 * (accueil, après les tarifs, et page Tarifs)
 */
export async function HongKongSpotlight() {
  const locale = await getLocale();
  const points = [
    { icon: Timer, text: hk(HK.facts[0].value, locale) + " " + hk(HK.facts[0].label, locale) },
    { icon: Globe, text: hk(HK.facts[1].value, locale) + " " + hk(HK.facts[1].label, locale) },
    { icon: Wallet, text: hk(HK.get[2].title, locale) },
    { icon: Languages, text: hk(HK.get[3].title, locale) },
  ];

  return (
    <section className="py-16 sm:py-24" aria-labelledby="hk-spot-title">
      <div className="container-site">
        <Reveal scale={0.97} direction="none">
          <div className="tone-dark grain relative overflow-hidden rounded-[2.5rem] bg-ink px-7 py-12 text-white sm:px-12 sm:py-16 lg:px-16">
            <div className="pointer-events-none absolute -right-32 -top-32 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(247_202_15/0.2),transparent)]" aria-hidden />
            <div className="pointer-events-none absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-[radial-gradient(closest-side,rgb(226_65_46/0.16),transparent)]" aria-hidden />
            {/* 香港 = Hong Kong */}
            <BrushText text="香港" className="pointer-events-none absolute -bottom-6 right-4 hidden h-48 text-brand-500/[0.07] md:block lg:h-64" />

            <div className="relative grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-center">
              <div>
                <p className="eyebrow">{hk(HK.spotEyebrow, locale)}</p>
                <h2 id="hk-spot-title" className="display mt-6 text-[2.4rem] leading-[0.95] text-white sm:text-6xl">
                  {withMark(hk(HK.spotTitle, locale))}
                </h2>
                <p className="mt-6 max-w-xl text-lg text-white/80">{hk(HK.spotText, locale)}</p>
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {points.map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-center gap-3 text-[15px] font-semibold text-white/90">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-brand-500">
                        <Icon className="size-[18px]" aria-hidden />
                      </span>
                      {text}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[1.75rem] bg-white/[0.06] p-7 ring-1 ring-white/10 backdrop-blur sm:p-8">
                <div className="flex items-center gap-3 text-sm font-bold text-white/70">
                  <Building2 className="size-5 text-brand-500" aria-hidden />
                  {hk(HK.priceTotal.label, locale)}
                </div>
                <p className="mt-5 text-sm font-bold text-white/70">{hk(HK.spotFrom, locale)}</p>
                <p className="display text-[2.6rem] leading-none text-brand-500 sm:text-5xl">{hk(HK.spotPrice, locale)}</p>
                <p className="mt-2 text-sm text-white/70">{hk(HK.spotPriceNote, locale)}</p>

                <div className="mt-8 flex flex-col gap-3">
                  <Link
                    href={HK_PAGE}
                    className="btn-gold group flex items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-extrabold"
                  >
                    {hk(HK.ctaDiscover, locale)}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </Link>
                  <a
                    href={HK_PDF.href}
                    download={HK_PDF.fileName}
                    className="flex items-center justify-center gap-2.5 rounded-xl border-2 border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:border-brand-500 hover:text-brand-400"
                  >
                    <Download className="size-4" aria-hidden />
                    {hk(HK.ctaDownload, locale)}
                  </a>
                  <p className="text-center text-xs text-white/55">{locale === "en" ? HK_PDF.sizeEn : HK_PDF.sizeFr}</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
