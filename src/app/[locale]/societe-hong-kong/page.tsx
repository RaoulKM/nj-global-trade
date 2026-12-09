import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ArrowRight, Download, MessageCircle } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { getSettings } from "@/lib/data";
import { SITE_URL, alternates, localizedPath } from "@/lib/seo";
import { whatsappLink } from "@/lib/whatsapp";
import {
  HK,
  HK_OFFER_SLUG,
  HK_PAGE,
  HK_PDF,
  HK_VALID_UNTIL,
  hk,
} from "@/content/hong-kong";

/**
 * Page « Société à Hong Kong » — service Implantation en Asie
 * Maquette B « Le dossier » validée le 9 décembre 2026.
 * Textes et prix : src/content/hong-kong.ts · Fiche PDF : public/docs/
 */

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const title = hk(HK.heroTitle, locale).replace(/<\/?m>/g, "");
  const description = hk(HK.heroText, locale);
  return {
    alternates: alternates(locale, HK_PAGE),
    title,
    description,
    openGraph: { title, description },
  };
}

export const revalidate = 60;

/** « <m>mot</m> » → mot en or ; « <b>…</b> » → gras blanc */
function rich(text: string): ReactNode {
  return text.split(/(<m>.*?<\/m>|<b>.*?<\/b>)/).map((part, i) => {
    if (part.startsWith("<m>"))
      return (
        <span key={i} className="text-brand-500">
          {part.slice(3, -4)}
        </span>
      );
    if (part.startsWith("<b>"))
      return (
        <strong key={i} className="text-white">
          {part.slice(3, -4)}
        </strong>
      );
    return part;
  });
}

const H2 = "display text-[2.5rem] leading-[0.92] text-ink sm:text-[3.5rem]";
const EYEBROW =
  "text-[13px] font-extrabold uppercase tracking-[0.22em] text-brand-700";

export default async function HongKongPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [tn, settings] = await Promise.all([
    getTranslations("Nav"),
    getSettings(),
  ]);
  const t = (v: { fr: string; en: string }) => hk(v, locale);

  const devisHref = `/devis?formule=${HK_OFFER_SLUG}`;
  const waHref = whatsappLink(settings.whatsapp, t(HK.whatsappMessage));
  const url = `${SITE_URL}${localizedPath(locale, HK_PAGE)}`;

  // Données structurées : le service et son prix
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t(HK.priceTotal.label),
    serviceType:
      locale === "en"
        ? "Hong Kong company formation"
        : "Création de société à Hong Kong",
    description: t(HK.heroText),
    url,
    provider: {
      "@type": "Organization",
      name: "NJ Global Trade Co., Ltd",
      url: SITE_URL,
    },
    areaServed: ["Africa", "Europe", "Canada"],
    offers: {
      "@type": "Offer",
      price: "1405",
      priceCurrency: "EUR",
      priceValidUntil: HK_VALID_UNTIL,
      url,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* ---------- En-tête : promesse + certificat ---------- */}
      <section className="tone-dark grain relative overflow-hidden bg-ink pb-20 pt-36 text-white sm:pb-24 sm:pt-44">
        <div
          className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(247_202_15/0.16),transparent)]"
          aria-hidden
        />
        <div className="container-site relative grid items-center gap-14 lg:grid-cols-[1.35fr_1fr]">
          <div className="flex flex-col gap-6">
            <nav
              aria-label="Breadcrumb"
              className="anim-rise flex flex-wrap items-center gap-2 text-sm text-white/75"
            >
              <Link
                href="/services"
                className="inline-flex min-h-11 items-center hover:text-brand-400"
              >
                {tn("services")}
              </Link>
              <span className="text-brand-500">/</span>
              <span>{t(HK.crumbImplantation)}</span>
              <span className="text-brand-500">/</span>
              <span className="text-white" aria-current="page">
                {t(HK.crumbHk)}
              </span>
            </nav>
            <h1
              className="anim-rise display text-[2.9rem] leading-[0.92] text-white [overflow-wrap:anywhere] sm:text-7xl lg:text-[4.25rem] xl:text-[4.75rem]"
              style={{ ["--delay" as string]: "0.1s" }}
            >
              {rich(t(HK.heroTitle))}
            </h1>
            <p
              className="anim-rise max-w-xl text-lg text-white/80"
              style={{ ["--delay" as string]: "0.2s" }}
            >
              {t(HK.heroText)}
            </p>
            <div
              className="anim-rise flex flex-col gap-3 sm:flex-row sm:flex-wrap"
              style={{ ["--delay" as string]: "0.3s" }}
            >
              <Link
                href={devisHref}
                className="btn-gold group inline-flex items-center justify-center gap-2.5 rounded-xl px-6 py-4 text-sm font-extrabold"
              >
                {t(HK.ctaChoose)}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
              <a
                href={HK_PDF.href}
                download={HK_PDF.fileName}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl border-2 border-white/30 px-6 py-3.5 text-sm font-extrabold text-white transition hover:border-brand-500 hover:text-brand-400"
              >
                <Download className="size-4" aria-hidden />
                {t(HK.ctaDownload)}
              </a>
            </div>
            <p
              className="anim-rise text-sm text-white/60"
              style={{ ["--delay" as string]: "0.35s" }}
            >
              {rich(t(HK.heroPrice))}
            </p>
          </div>

          {/* Visuel : le certificat de constitution, tamponné */}
          <div
            className="anim-rise relative mx-auto hidden h-[27rem] w-[22rem] sm:block"
            style={{ ["--delay" as string]: "0.25s" }}
            aria-hidden
          >
            <div className="absolute left-10 top-8 h-[24rem] w-[19rem] rotate-6 rounded-xl bg-cream-dark" />
            <div className="absolute left-2 top-2 flex h-[25rem] w-80 -rotate-3 flex-col gap-3 rounded-xl bg-cream p-8 text-ink shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-700">
                {t(HK.certRegistry)}
              </span>
              <span className="display text-[1.9rem] leading-[0.95]">
                Certificate of Incorporation
              </span>
              <span className="h-px bg-line" />
              <span className="text-xs text-ink-subtle">Company name</span>
              <span className="text-[15px] font-extrabold">
                {t(HK.certName)}
              </span>
              <span className="text-xs text-ink-subtle">
                Date of incorporation
              </span>
              <span className="text-sm font-bold">J + 5</span>
              <span className="mt-auto h-1.5 w-3/4 rounded-full bg-line" />
              <span className="h-1.5 w-1/2 rounded-full bg-line" />
              <span className="brush-cn absolute bottom-7 right-7 flex size-[5.25rem] -rotate-[14deg] items-center justify-center rounded-full border-4 border-cinnabar-500 text-3xl text-cinnabar-500">
                香港
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Bande or : 4 chiffres clés ---------- */}
      <section className="bg-brand-500 py-7" aria-label={t(HK.tagline)}>
        <Stagger
          as="ul"
          className="container-site grid gap-5 text-ink sm:grid-cols-2 lg:grid-cols-4"
        >
          {HK.band.map((b) => (
            <StaggerItem key={b.value.fr} as="li">
              <strong className="display block text-[2rem] leading-none lg:text-[2.1rem] xl:text-4xl">
                {t(b.value)}
              </strong>
              <span className="text-sm font-medium">{t(b.label)}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ---------- Calendrier + encadré prix ---------- */}
      <section className="py-20 sm:py-28" aria-labelledby="hk-cal">
        <div className="container-site grid items-start gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <Reveal>
              <p className={EYEBROW}>{t(HK.calEyebrow)}</p>
              <h2 id="hk-cal" className={`${H2} mt-3`}>
                {t(HK.calTitle)}
              </h2>
            </Reveal>
            <Stagger
              as="ol"
              className="mt-10 flex flex-col gap-8 border-l-[3px] border-brand-500"
            >
              {HK.cal.map((c) => (
                <StaggerItem key={c.title.fr} as="li" className="relative pl-8">
                  <span
                    className={`absolute -left-[11.5px] top-0.5 size-5 rounded-full ring-4 ring-white ${"key" in c && c.key ? "bg-brand-500" : "bg-ink"}`}
                    aria-hidden
                  />
                  <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-brand-700">
                    {t(c.time)}
                  </span>
                  <h3 className="mt-1 text-xl font-extrabold text-ink">
                    {t(c.title)}
                  </h3>
                  <p className="mt-1 text-ink-muted">{t(c.text)}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <Reveal delay={0.1} className="lg:sticky lg:top-28">
            <aside
              className="tone-dark flex flex-col gap-4 rounded-[1.75rem] bg-ink p-8 text-white"
              aria-label={t(HK.priceTotal.label)}
            >
              <p className="font-extrabold text-brand-500">
                {t(HK.priceTotal.label)}
              </p>
              <p className="display whitespace-nowrap text-[2.5rem] leading-[0.9] sm:text-[3.25rem]">
                {t(HK.spotPrice)}
              </p>
              <p className="-mt-1 text-sm text-white/65">{t(HK.asideSub)}</p>
              <ul className="mt-2 flex flex-col gap-2.5 text-sm">
                {HK.aside.map((a) => (
                  <li key={a.label.fr} className="flex justify-between gap-3">
                    <span className="text-white/85">{t(a.label)}</span>
                    <strong
                      className={
                        "gold" in a && a.gold ? "text-brand-500" : undefined
                      }
                    >
                      {t(a.value)}
                    </strong>
                  </li>
                ))}
              </ul>
              <p className="border-t border-white/15 pt-4 text-[13px] text-white/65">
                {t(HK.asideYearly)}
              </p>
              <Link
                href={devisHref}
                className="btn-gold mt-1 rounded-xl px-6 py-4 text-center text-sm font-extrabold"
              >
                {t(HK.ctaChoose)}
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-white underline underline-offset-4 hover:text-brand-400"
              >
                <MessageCircle className="size-4" aria-hidden />
                {t(HK.whatsappShort)}
              </a>
              <p className="text-xs leading-relaxed text-white/50">
                {t(HK.asideFine)}
              </p>
            </aside>
          </Reveal>
        </div>
      </section>

      {/* ---------- Vivre en Chine ? ---------- */}
      <section className="bg-cream py-20" aria-labelledby="hk-china">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2">
          <Reveal className="flex flex-col gap-4">
            <h2
              id="hk-china"
              className="display text-[2.3rem] leading-[0.92] text-ink sm:text-5xl"
            >
              {t(HK.chinaTitle)}
            </h2>
            <p className="text-[17px] text-ink-muted">{t(HK.chinaText)}</p>
            <Link
              href="/devis?formule=pack-installation-chine"
              className="group inline-flex items-center gap-2 font-extrabold text-brand-700 hover:text-ink"
            >
              {t(HK.chinaLink)}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          </Reveal>
          <Reveal delay={0.1} className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[1.25rem] bg-white p-6 ring-2 ring-brand-500">
              <strong className="text-ink">{t(HK.miniHk.title)}</strong>
              <p className="mt-2 text-sm text-ink-muted">{t(HK.miniHk.text)}</p>
            </div>
            <div className="rounded-[1.25rem] bg-white p-6 ring-1 ring-line">
              <strong className="text-ink">{t(HK.miniCn.title)}</strong>
              <p className="mt-2 text-sm text-ink-muted">{t(HK.miniCn.text)}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Fiche PDF ---------- */}
      <section className="py-20 sm:py-28" aria-labelledby="hk-pdf">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          {/* Aperçu des 3 pages */}
          <Reveal>
            <div className="flex justify-center gap-3.5 sm:gap-5" aria-hidden>
              <div className="flex h-44 w-32 -rotate-[5deg] flex-col gap-1.5 rounded-md bg-white p-3 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.45)] ring-1 ring-line">
                <span className="h-2 rounded-sm bg-ink" />
                <span className="h-1.5 w-3/4 bg-brand-500" />
                <span className="h-1 bg-line" />
                <span className="h-1 bg-line" />
                <span className="h-8 bg-cream" />
                <span className="h-1 w-2/3 bg-line" />
              </div>
              <div className="-mt-5 flex h-44 w-32 flex-col gap-1.5 rounded-md bg-white p-3 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.45)] ring-1 ring-line">
                <span className="h-2 rounded-sm bg-ink" />
                <span className="h-1 bg-line" />
                <span className="h-1 w-4/5 bg-line" />
                <span className="h-10 bg-cream" />
                <span className="h-1 bg-line" />
              </div>
              <div className="flex h-44 w-32 rotate-[5deg] flex-col gap-1.5 rounded-md bg-white p-3 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.45)] ring-1 ring-line">
                <span className="h-2 rounded-sm bg-ink" />
                <span className="h-1 bg-line" />
                <span className="h-6 rounded-sm bg-brand-500" />
                <span className="h-1 bg-line" />
                <span className="h-1 w-1/2 bg-line" />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-4">
            <h2
              id="hk-pdf"
              className="display text-[2.3rem] leading-[0.92] text-ink sm:text-5xl"
            >
              {t(HK.pdfTitle3)}
            </h2>
            <p className="text-[17px] text-ink-muted">{t(HK.pdfText3)}</p>
            <a
              href={HK_PDF.href}
              download={HK_PDF.fileName}
              className="inline-flex items-center justify-center gap-2.5 self-start rounded-xl bg-ink px-6 py-4 text-sm font-extrabold text-white transition hover:bg-ink-700"
            >
              <Download className="size-4 text-brand-500" aria-hidden />
              {t(HK.pdfButton)}
            </a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
