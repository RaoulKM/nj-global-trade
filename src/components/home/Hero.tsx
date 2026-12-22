import Image from "next/image";
import { ArrowRight, Compass, Handshake, MapPinned, MessageCircle, Plane, Ship, Truck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { Magnetic, mark } from "@/components/motion";
import { BrushText, Seal } from "@/components/ui/Chinese";
import { whatsappLink } from "@/lib/whatsapp";
import { LocalClock } from "./LocalClock";

const v = (vars: Record<string, string>) => vars as CSSProperties;

/**
 * HERO — composant serveur, toutes les entrées en CSS pur :
 * le titre (élément principal / LCP) s'affiche sans attendre le JavaScript.
 */
export async function Hero({ whatsapp, cities, locale }: { whatsapp: string; cities: string; locale: string }) {
  const [t, tp] = await Promise.all([getTranslations("Hero"), getTranslations("Pillars")]);

  const pillars = [
    { icon: MapPinned, title: tp("field"), text: tp("fieldText") },
    { icon: Compass, title: tp("expertise"), text: tp("expertiseText") },
    { icon: Handshake, title: tp("support"), text: tp("supportText") },
  ];

  return (
    <section className="tone-dark grain relative overflow-hidden bg-ink text-white" aria-labelledby="hero-title">
      {/* ---------- Décor ---------- */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {/* halo doré */}
        <div className="absolute -right-40 -top-40 size-[46rem] rounded-full bg-[radial-gradient(closest-side,rgb(247_202_15/0.22),transparent)]" />
        <div className="absolute -bottom-60 -left-40 size-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(226_65_46/0.14),transparent)]" />
        {/* couloirs maritimes en pointillés */}
        <svg className="absolute inset-0 h-full w-full opacity-[0.18]" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
          <path d="M-40 760C260 640 420 700 640 560S1020 240 1480 220" stroke="#f7ca0f" strokeWidth="1.5" className="route-dash" />
          <path d="M-40 520C200 470 360 360 620 380S1100 600 1480 520" stroke="#fff" strokeWidth="1" strokeDasharray="2 10" />
          <path d="M200 960C380 760 520 640 900 640S1300 760 1480 700" stroke="#fff" strokeWidth="1" strokeDasharray="2 10" />
        </svg>
        {/* 门户 = "portail" — calligraphie géante en filigrane */}
        <BrushText text="门户" vertical className="pointer-events-none absolute -right-3 top-24 h-72 text-brand-500/[0.08] sm:h-[55%] lg:-right-6 lg:h-[78%] lg:text-brand-500/[0.07]" />
      </div>

      <div className="container-site relative z-10 pb-10 pt-32 sm:pt-40 lg:pt-44">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12">
          {/* ---------- Texte ---------- */}
          <div>
            <p className="anim-rise eyebrow" style={v({ "--delay": "0.05s" })}>
              {t("eyebrow")}
            </p>

            <h1 id="hero-title" className="hero-title display mt-7 text-[clamp(2.5rem,11vw,5.5rem)] lg:text-[clamp(4rem,8.4vw,7.4rem)] text-white">
              <span className="anim-line">
                <span style={v({ "--delay": "0.12s" })}>{t("line1")}</span>
              </span>
              <span className="anim-line">
                <span style={v({ "--delay": "0.24s" })}>{t.rich("line2", { m: mark })}</span>
              </span>
            </h1>

            <p className="anim-rise mt-8 max-w-xl text-lg leading-[1.75] text-white/75 sm:text-xl" style={v({ "--delay": "0.4s" })}>
              {t("subtitle")}
            </p>

            <div className="anim-rise mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5" style={v({ "--delay": "0.55s" })}>
              <Magnetic className="block sm:inline-block">
                <Link href="/devis" className="btn-gold group flex items-center justify-center gap-3 rounded-xl px-8 py-4 text-base font-extrabold">
                  {t("cta")}
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </Magnetic>
              <a
                href={whatsappLink(whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="glass flex items-center justify-center gap-2.5 rounded-xl px-7 py-4 text-base font-semibold text-white transition hover:bg-white/10"
              >
                <MessageCircle className="size-5 text-whatsapp-light" aria-hidden />
                {t("whatsapp")}
              </a>
            </div>

            {cities && (
              <p className="anim-rise mt-8 flex items-center gap-3 text-sm text-white/70" style={v({ "--delay": "0.7s" })}>
                <span className="flex -space-x-1.5" aria-hidden>
                  <span className="flex size-7 items-center justify-center rounded-full bg-cinnabar-500 text-[10px] font-black text-white ring-2 ring-ink">CN</span>
                  <span className="flex size-7 items-center justify-center rounded-full bg-brand-500 text-[10px] font-black text-ink ring-2 ring-ink">CM</span>
                </span>
                {t("presence", { cities })}
              </p>
            )}
          </div>

          {/* ---------- Billet d'expédition ---------- */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none" role="img" aria-label={t("ticketCaption")}>
            {/* Sceau qui "tamponne" le billet */}
            <Seal className="anim-stamp absolute -left-2 -top-8 z-20 size-20 drop-shadow-[0_10px_20px_rgb(226_65_46/0.35)] sm:-left-6 sm:size-28 lg:-left-10" style={v({ "--delay": "1.25s" })} />

            <div
              className="anim-card ticket-notch relative overflow-hidden rounded-[1.75rem] bg-ink-800 shadow-[0_40px_100px_-30px_rgb(0_0_0/0.9)] ring-1 ring-white/10"
              style={v({ "--r": "2deg", "--r0": "10deg", "--fx": "60px", "--fy": "60px", "--delay": "0.3s", "--notch": "64%" })}
              aria-hidden
            >
              {/* Liseré or */}
              <div className="absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-brand-500/30" />

              <div className="relative aspect-[16/9] overflow-hidden">
                <Image
                  src="/images/transport-hero.webp"
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 36vw"
                  quality={70}
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-800 via-ink-800/20 to-transparent" />
                <span className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-full bg-ink/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur">
                  <span className="anim-blink size-2 rounded-full bg-cinnabar-500" />
                  {t("ticketStatus")}
                </span>
              </div>

              <div className="relative px-6 pb-6 pt-2 sm:px-8">
                {/* CAN → DLA */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/70">{t("ticketFrom")}</p>
                    <p className="stencil mt-1 text-4xl leading-none text-white min-[375px]:text-5xl sm:text-6xl">CAN</p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-white/75">
                      Guangzhou <BrushText text="中国" className="h-4 text-cinnabar-400" />
                    </p>
                  </div>
                  <div className="relative mb-9 w-10 min-[375px]:w-20 sm:w-28">
                    <div className="h-px w-full border-t border-dashed border-brand-500/60" />
                    <Plane className="absolute -top-2.5 left-0 size-5 rotate-45 text-brand-500 [animation:ticket-fly_4s_ease-in-out_infinite]" />
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/70">{t("ticketTo")}</p>
                    <p className="stencil mt-1 text-4xl leading-none text-gold min-[375px]:text-5xl sm:text-6xl">DLA</p>
                    <p className="mt-2 flex items-center justify-end gap-2 text-sm text-white/75">
                      <BrushText text="非洲" className="h-4 text-cinnabar-400" /> Douala
                    </p>
                  </div>
                </div>

                {/* Progression */}
                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="anim-progress h-full rounded-full bg-gradient-to-r from-cinnabar-500 via-brand-500 to-brand-300" style={v({ "--p": "0.72", "--delay": "1.1s" })} />
                </div>

                {/* Perforation */}
                <div className="my-6 border-t-2 border-dashed border-white/10" />

                <dl className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">{t("ticketMode")}</dt>
                    <dd className="mt-1.5 flex gap-1.5 text-brand-500">
                      <Ship className="size-4" /> <Plane className="size-4" /> <Truck className="size-4" />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">{t("ticketContainer")}</dt>
                    <dd className="stencil mt-1 text-base text-white">NJGU 2612·7</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">{t("ticketSteps")}</dt>
                    <dd className="mt-1 font-bold text-white">{t("ticketStepsValue")}</dd>
                  </div>
                </dl>

                <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-white/[0.04] px-4 py-3 text-xs text-white/75">
                  <span>
                    CAN <LocalClock timeZone="Asia/Shanghai" locale={locale} className="ml-1 font-mono font-bold text-white" />
                  </span>
                  <span className="h-4 w-px bg-white/15" />
                  <span>
                    DLA <LocalClock timeZone="Africa/Douala" locale={locale} className="ml-1 font-mono font-bold text-white" />
                  </span>
                </div>

                {/* Code-barres + connaissement */}
                <div className="mt-5 flex items-end justify-between gap-4">
                  <div
                    className="h-10 flex-1 opacity-80"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(90deg,#fff 0 2px,transparent 2px 4px,#fff 4px 5px,transparent 5px 9px,#fff 9px 12px,transparent 12px 13px)",
                    }}
                  />
                  <p className="text-right text-[10px] uppercase tracking-[0.2em] text-white/70">
                    {t("ticketBL")}
                    <span className="stencil mt-0.5 block text-sm tracking-[0.08em] text-white">NJ-2612-0001</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Piliers (verre) ---------- */}
        <ul className="anim-rise mt-16 grid gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-3" style={v({ "--delay": "0.9s" })}>
          {pillars.map(({ icon: Icon, title, text }) => (
            <li key={title} className="group flex items-start gap-4 bg-ink/90 p-6 transition-colors hover:bg-ink-800 sm:p-7">
              <span className="flex size-11 shrink-0 rotate-45 items-center justify-center rounded-xl border border-brand-500/40 bg-brand-500/10 transition duration-500 group-hover:rotate-[135deg] group-hover:bg-brand-500">
                <Icon className="size-5 -rotate-45 text-brand-500 transition duration-500 group-hover:-rotate-[135deg] group-hover:text-ink" aria-hidden />
              </span>
              <div>
                <h2 className="text-base font-bold text-white">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-white/70">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
