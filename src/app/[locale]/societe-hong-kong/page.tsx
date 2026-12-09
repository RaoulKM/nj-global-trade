import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  Download,
  FileText,
  Info,
  Languages,
  MapPin,
  MessageCircle,
  TriangleAlert,
  Wallet,
  X,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { withMark } from "@/components/home/HongKongSpotlight";
import { getSettings } from "@/lib/data";
import { SITE_URL, alternates, localizedPath } from "@/lib/seo";
import { whatsappLink } from "@/lib/whatsapp";
import { HK, HK_OFFER_SLUG, HK_PAGE, HK_PDF, HK_VALID_UNTIL, hk } from "@/content/hong-kong";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const title = hk(HK.title, locale).replace(/<\/?m>/g, "");
  return {
    alternates: alternates(locale, HK_PAGE),
    title,
    description: hk(HK.subtitle, locale),
    openGraph: { title, description: hk(HK.subtitle, locale) },
  };
}

export const revalidate = 60;

const GET_ICONS = { building: Building2, "map-pin": MapPin, wallet: Wallet, languages: Languages } as const;

/** Titre de section, même style que le reste du site */
function SectionTitle({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <Reveal className={className}>
      <h2 id={id} className="display text-[2.2rem] leading-none text-ink sm:text-5xl">
        {children}
      </h2>
    </Reveal>
  );
}

export default async function HongKongPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [tn, settings] = await Promise.all([getTranslations("Nav"), getSettings()]);
  const t = (v: { fr: string; en: string }) => hk(v, locale);
  const en = locale === "en";

  const devisHref = `/devis?formule=${HK_OFFER_SLUG}`;
  const waHref = whatsappLink(settings.whatsapp, t(HK.whatsappMessage));
  const pdfSize = en ? HK_PDF.sizeEn : HK_PDF.sizeFr;

  // Données structurées : un service avec son prix (aide Google à comprendre l'offre)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t(HK.priceTotal.label),
    serviceType: en ? "Hong Kong company formation" : "Création de société à Hong Kong",
    description: t(HK.subtitle),
    url: `${SITE_URL}${localizedPath(locale, HK_PAGE)}`,
    provider: { "@type": "Organization", name: "NJ Global Trade Co., Ltd", url: SITE_URL },
    areaServed: ["Africa", "Europe", "Canada"],
    offers: {
      "@type": "Offer",
      price: "1405",
      priceCurrency: "EUR",
      priceValidUntil: HK_VALID_UNTIL,
      url: `${SITE_URL}${localizedPath(locale, HK_PAGE)}`,
    },
  };

  // Lignes du tableau des prix (format des nombres selon la langue)
  const num = (x: string | { fr: string; en: string }) => (typeof x === "string" ? (en ? x.replace(/ /g, ",") : x) : t(x));
  const priceList = [
    ...HK.priceRows.map((r) => ({ key: r.label.fr, label: t(r.label), rmb: num(r.rmb), eur: num(r.eur), fcfa: num(r.fcfa), total: false })),
    { key: "total", label: t(HK.priceTotal.label), rmb: num(HK.priceTotal.rmb), eur: num(HK.priceTotal.eur), fcfa: num(HK.priceTotal.fcfa), total: true },
    { key: "yearly", label: t(HK.priceYearly.label), rmb: num(HK.priceYearly.rmb), eur: num(HK.priceYearly.eur), fcfa: num(HK.priceYearly.fcfa), total: false },
  ];

  const btnGold = "btn-gold group inline-flex items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-extrabold";
  const btnLine =
    "inline-flex items-center justify-center gap-2.5 rounded-xl border-2 px-6 py-3 text-sm font-bold transition";

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <PageHero
        eyebrow={t(HK.eyebrow)}
        title={withMark(t(HK.title))}
        subtitle={t(HK.subtitle)}
        crumbs={[{ label: tn("home"), href: "/" }, { label: tn("pricing"), href: "/tarifs" }, { label: en ? "Hong Kong company" : "Société à Hong Kong" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href={devisHref} className={btnGold}>
            {t(HK.ctaChoose)}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <a href={HK_PDF.href} download={HK_PDF.fileName} className={`${btnLine} border-white/25 text-white hover:border-brand-500 hover:text-brand-400`}>
            <Download className="size-4" aria-hidden />
            {t(HK.ctaDownload)}
          </a>
          <a href={waHref} target="_blank" rel="noopener noreferrer" className={`${btnLine} border-transparent text-white/85 hover:text-brand-400`}>
            <MessageCircle className="size-4" aria-hidden />
            {t(HK.ctaWhatsapp)}
          </a>
        </div>
        <p className="mt-4 text-xs text-white/55">{pdfSize}</p>
      </PageHero>

      {/* Chiffres clés */}
      <section className="relative z-10 -mt-10 sm:-mt-12" aria-label={t(HK.tagline)}>
        <div className="container-site">
          <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {HK.facts.map((f) => (
              <StaggerItem key={f.label.fr}>
                <div className="h-full rounded-2xl bg-white p-5 shadow-card ring-1 ring-ink/5 sm:p-6">
                  <p className="display whitespace-nowrap text-[1.7rem] leading-none text-ink sm:text-4xl">{t(f.value)}</p>
                  <p className="mt-2 text-sm text-ink-muted">{t(f.label)}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Avertissement visa */}
      <section className="pt-12 sm:pt-16">
        <div className="container-site">
          <Reveal>
            <div className="flex gap-4 rounded-2xl bg-cinnabar-500/10 p-5 ring-1 ring-cinnabar-500/25 sm:items-center sm:p-6">
              <TriangleAlert className="mt-0.5 size-6 shrink-0 text-cinnabar-700 sm:mt-0" aria-hidden />
              <p className="text-[15px] font-medium text-ink">
                {t(HK.warning)}{" "}
                <Link href="/tarifs#offres-asie" className="font-bold text-cinnabar-700 underline underline-offset-2 hover:text-ink">
                  {t(HK.compareLink)}
                </Link>
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Ce que vous obtenez */}
      <section className="py-16 sm:py-24" aria-labelledby="hk-get">
        <div className="container-site">
          <SectionTitle id="hk-get" className="text-center">{t(HK.getTitle)}</SectionTitle>
          <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HK.get.map((g) => {
              const Icon = GET_ICONS[g.icon];
              return (
                <StaggerItem key={g.icon}>
                  <article className="h-full rounded-[1.5rem] bg-white p-7 ring-1 ring-ink/10">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-brand-100 text-brand-800">
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <h3 className="mt-5 text-lg font-extrabold text-ink">{t(g.title)}</h3>
                    <p className="mt-2 text-[15px] text-ink-muted">{t(g.text)}</p>
                  </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* Prix */}
      <section className="tone-dark bg-ink py-16 text-white sm:py-24" aria-labelledby="hk-price">
        <div className="container-site">
          <Reveal>
            <h2 id="hk-price" className="display text-center text-[2.2rem] leading-none text-white sm:text-5xl">
              {t(HK.priceTitle)}
            </h2>
            <p className="mt-4 text-center text-sm text-white/60">{t(HK.validUntil)}</p>
          </Reveal>
          <Reveal delay={0.1}>
            {/* Mobile : une ligne par service, les 3 montants en dessous */}
            <dl className="mx-auto mt-10 divide-y divide-white/10 overflow-hidden rounded-[1.5rem] ring-1 ring-white/10 sm:hidden">
              {priceList.map((r) => (
                <div key={r.key} className={r.total ? "bg-brand-500 px-5 py-4 text-ink" : "px-5 py-4"}>
                  <dt className={r.total ? "font-extrabold" : "font-medium text-white/85"}>{r.label}</dt>
                  <dd className="mt-2 grid grid-cols-3 gap-2 text-sm tabular-nums">
                    {[
                      [t(HK.priceCols.fcfa), r.fcfa],
                      [t(HK.priceCols.eur), r.eur],
                      [t(HK.priceCols.rmb), r.rmb],
                    ].map(([k, val]) => (
                      <span key={k} className="flex flex-col">
                        <span className={r.total ? "text-[11px] font-bold uppercase text-ink/60" : "text-[11px] font-bold uppercase text-white/45"}>{k}</span>
                        <span className={r.total ? "font-extrabold" : "font-semibold"}>{val}</span>
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mx-auto mt-10 hidden max-w-4xl overflow-x-auto rounded-[1.5rem] ring-1 ring-white/10 sm:block">
              <table className="w-full min-w-[36rem] text-left text-[15px]">
                <thead className="bg-white/[0.06] text-xs font-extrabold uppercase tracking-wider text-white/60">
                  <tr>
                    <th scope="col" className="px-5 py-4">{t(HK.priceCols.service)}</th>
                    <th scope="col" className="px-4 py-4 text-right">{t(HK.priceCols.rmb)}</th>
                    <th scope="col" className="px-4 py-4 text-right">{t(HK.priceCols.eur)}</th>
                    <th scope="col" className="px-5 py-4 text-right">{t(HK.priceCols.fcfa)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {HK.priceRows.map((r) => {
                    const v = (x: string | { fr: string; en: string }) => (typeof x === "string" ? (en ? x.replace(/ /g, ",") : x) : t(x));
                    return (
                      <tr key={r.label.fr}>
                        <th scope="row" className="px-5 py-4 font-medium text-white/85">{t(r.label)}</th>
                        <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">{v(r.rmb)}</td>
                        <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">{v(r.eur)}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums">{v(r.fcfa)}</td>
                      </tr>
                    );
                  })}
                  <tr className="bg-brand-500 text-ink">
                    <th scope="row" className="px-5 py-4 text-base font-extrabold">{t(HK.priceTotal.label)}</th>
                    <td className="whitespace-nowrap px-4 py-4 text-right font-extrabold tabular-nums">{en ? "10,550" : HK.priceTotal.rmb}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-right font-extrabold tabular-nums">{en ? "1,405" : HK.priceTotal.eur}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-extrabold tabular-nums">{en ? "923,000" : HK.priceTotal.fcfa}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-5 py-4 font-medium text-white/75">{t(HK.priceYearly.label)}</th>
                    <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums text-white/75">{t(HK.priceYearly.rmb)}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums text-white/75">{t(HK.priceYearly.eur)}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums text-white/75">{t(HK.priceYearly.fcfa)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mx-auto mt-5 max-w-4xl text-center text-sm text-white/65">{t(HK.priceNote)}</p>
            <div className="mt-8 flex justify-center">
              <Link href={devisHref} className={btnGold}>
                {t(HK.ctaChoose)}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Étapes */}
      <section className="py-16 sm:py-24" aria-labelledby="hk-steps">
        <div className="container-site">
          <SectionTitle id="hk-steps" className="text-center">{t(HK.stepsTitle)}</SectionTitle>
          <Stagger as="ol" className="mx-auto mt-12 max-w-4xl space-y-4">
            {HK.steps.map((s, i) => (
              <StaggerItem key={s.title.fr} as="li">
                <div className="flex gap-5 rounded-[1.5rem] bg-white p-6 ring-1 ring-ink/10 sm:items-center sm:p-7">
                  <span className="display flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-2xl text-ink">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-6">
                    <div className="flex-1">
                      <h3 className="text-lg font-extrabold text-ink">{t(s.title)}</h3>
                      <p className="mt-1 text-[15px] text-ink-muted">{t(s.text)}</p>
                    </div>
                    <span className="mt-3 inline-flex shrink-0 rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white sm:mt-0">
                      {t(s.time)}
                    </span>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Documents + comparatif */}
      <section className="pb-16 sm:pb-24">
        <div className="container-site grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-[1.75rem] bg-white p-7 ring-1 ring-ink/10 sm:p-9" role="region" aria-labelledby="hk-docs">
              <h2 id="hk-docs" className="display text-3xl leading-none text-ink sm:text-4xl">{t(HK.docsTitle)}</h2>
              <ul className="mt-7 space-y-4">
                {HK.docs.map((d) => (
                  <li key={d.fr} className="flex gap-3 text-[15px] text-ink">
                    <FileText className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
                    {t(d)}
                  </li>
                ))}
              </ul>
              <p className="mt-6 flex gap-2 text-sm text-ink-muted">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                {t(HK.docsNote)}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="h-full rounded-[1.75rem] bg-white p-7 ring-1 ring-ink/10 sm:p-9" role="region" aria-labelledby="hk-compare">
              <h2 id="hk-compare" className="display text-3xl leading-none text-ink sm:text-4xl">{t(HK.compareTitle)}</h2>
              <div className="mt-7 overflow-x-auto">
                <table className="w-full min-w-[26rem] text-left text-[15px]">
                  <thead>
                    <tr className="text-xs font-extrabold uppercase tracking-wider text-ink-subtle">
                      <td className="pb-3" />
                      <th scope="col" className="pb-3 pr-3">{t(HK.compareCols.china)}</th>
                      <th scope="col" className="pb-3 text-brand-800">{t(HK.compareCols.hk)}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {HK.compare.map((c) => {
                      const no = /^(non|no)\b/i.test(t(c.hk));
                      return (
                        <tr key={c.criteria.fr}>
                          <th scope="row" className="py-3.5 pr-3 font-bold text-ink">{t(c.criteria)}</th>
                          <td className="py-3.5 pr-3 text-ink-muted">{t(c.china)}</td>
                          <td className="py-3.5 font-semibold text-ink">
                            <span className="inline-flex items-start gap-1.5">
                              {no ? (
                                <X className="mt-0.5 size-4 shrink-0 text-cinnabar-700" aria-hidden />
                              ) : (
                                <Check className="mt-0.5 size-4 shrink-0 text-brand-700" aria-hidden />
                              )}
                              {t(c.hk)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <Link href="/tarifs#offres-asie" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand-800 hover:text-ink">
                {t(HK.compareLink)} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Bon à savoir */}
      <section className="pb-16 sm:pb-24" aria-labelledby="hk-good">
        <div className="container-site">
          <SectionTitle id="hk-good">{t(HK.goodTitle)}</SectionTitle>
          <Stagger as="ul" className="mt-8 grid gap-4 md:grid-cols-2">
            {HK.good.map((g) => (
              <StaggerItem key={g.fr} as="li">
                <div className="flex h-full gap-3 rounded-2xl bg-white p-6 text-[15px] text-ink ring-1 ring-ink/10">
                  <Info className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
                  {t(g)}
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal>
            <p className="mt-6 text-[15px] font-semibold text-ink">{t(HK.liveHk)}</p>
          </Reveal>
        </div>
      </section>

      {/* PDF + prochaine étape */}
      <section className="pb-20 sm:pb-28" aria-labelledby="hk-next">
        <div className="container-site">
          <Reveal scale={0.97} direction="none">
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-300 via-brand-500 to-brand-600 px-7 py-12 sm:px-12 sm:py-16">
              <div className="corrugated-light absolute inset-0" aria-hidden />
              <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center">
                <div>
                  <h2 id="hk-next" className="display text-[2.4rem] leading-[0.95] text-ink sm:text-6xl">{t(HK.nextTitle)}</h2>
                  <p className="mt-5 max-w-xl text-lg font-medium text-ink/80">{t(HK.nextText)}</p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2.5 rounded-xl bg-ink px-7 py-4 font-extrabold text-white transition hover:bg-ink-700"
                    >
                      <MessageCircle className="size-5 text-brand-500" aria-hidden /> {t(HK.ctaWhatsapp)}
                    </a>
                    <Link
                      href={devisHref}
                      className="flex items-center justify-center gap-2.5 rounded-xl border-2 border-ink px-7 py-3.5 font-bold text-ink transition hover:bg-ink hover:text-white"
                    >
                      {t(HK.ctaChoose)} <ArrowRight className="size-5" aria-hidden />
                    </Link>
                  </div>
                </div>

                <div className="rounded-[1.75rem] bg-white p-7 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)] sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-cinnabar-500 text-white">
                      <FileText className="size-7" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold text-ink">{t(HK.pdfTitle)}</h3>
                      <p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink-subtle">{pdfSize}</p>
                    </div>
                  </div>
                  <p className="mt-5 text-[15px] text-ink-muted">{t(HK.pdfText)}</p>
                  <a
                    href={HK_PDF.href}
                    download={HK_PDF.fileName}
                    className="mt-6 flex items-center justify-center gap-2.5 rounded-xl bg-ink px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-ink-700"
                  >
                    <Download className="size-4 text-brand-500" aria-hidden /> {t(HK.ctaDownload)}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
