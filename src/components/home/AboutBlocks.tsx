import Image from "next/image";
import { Compass, Handshake, MapPinned } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Reveal, Stagger, StaggerItem, mark } from "@/components/motion";
import { BrushText } from "@/components/ui/Chinese";

/* ============ Les 3 piliers — désormais avec un vrai contenu ============ */
export async function PillarsBar() {
  const t = await getTranslations("Pillars");
  const items = [
    { icon: MapPinned, title: t("field"), text: t("fieldText") },
    { icon: Compass, title: t("expertise"), text: t("expertiseText") },
    { icon: Handshake, title: t("support"), text: t("supportText") },
  ];
  return (
    <section className="relative z-10 -mt-6 sm:-mt-10" aria-label={items.map((i) => i.title).join(", ")}>
      <div className="container-site">
        <Stagger className="grid overflow-hidden rounded-3xl bg-brand-50 ring-1 ring-brand-200 sm:grid-cols-3">
          {items.map(({ icon: Icon, title, text }, i) => (
            <StaggerItem
              key={title}
              className={`group flex items-start gap-4 p-6 transition-colors hover:bg-brand-100 sm:p-7 ${i > 0 ? "border-t border-brand-200 sm:border-l sm:border-t-0" : ""}`}
            >
              <span className="flex size-12 shrink-0 rotate-45 items-center justify-center rounded-xl bg-brand-500 transition duration-500 group-hover:rotate-[135deg]">
                <Icon className="size-6 -rotate-45 text-ink transition duration-500 group-hover:-rotate-[135deg]" aria-hidden />
              </span>
              <div>
                <h2 className="text-base font-bold">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ============ Qui sommes-nous + Mission + Vision (section claire) ============ */
export async function AboutSection() {
  const t = await getTranslations("About");
  const cards = [
    { n: "01", label: t("missionLabel"), title: t("missionTitle"), text: t("missionText") },
    { n: "02", label: t("visionLabel"), title: t("visionTitle"), text: t("visionText") },
  ];
  return (
    <section className="relative overflow-hidden bg-cream pb-24 pt-28 sm:pb-32 sm:pt-36" aria-labelledby="about-title">
      {/* 环球 = "le monde" en filigrane */}
      <BrushText text="环球" vertical className="pointer-events-none absolute -left-3 top-24 h-72 text-ink/[0.04] lg:-left-4 lg:h-[70%]" />

      <div className="container-site relative grid gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div>
          <Reveal>
            <p className="eyebrow">{t("eyebrow")}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 id="about-title" className="mt-6 text-2xl font-bold leading-[1.35] text-ink sm:text-3xl lg:text-[2.35rem] lg:leading-[1.3]">
              {t("intro")}
            </h2>
          </Reveal>
          {/* Image découverte en rideau */}
          <Reveal className="relative mt-12" direction="none">
            <div data-reveal="" data-curtain="" className="relative aspect-[16/10] overflow-hidden rounded-[2rem] bg-ink">
              <Image src="/images/transport.webp" alt="" fill sizes="(max-width: 1024px) 100vw, 45vw" quality={70} className="object-contain p-6" />
              <div className="corrugated absolute inset-0" aria-hidden />
            </div>
            <span className="stencil absolute -bottom-5 right-6 rounded-lg bg-cinnabar-700 px-4 py-2 text-sm text-white shadow-lg">CAN → DLA</span>
          </Reveal>
        </div>

        <Stagger className="grid content-center gap-6">
          {cards.map((c) => (
            <StaggerItem key={c.label} direction="left">
              <article className="group relative overflow-hidden rounded-[1.75rem] bg-white p-8 shadow-[0_20px_60px_-30px_rgb(0_0_0/0.25)] ring-1 ring-black/5 transition duration-500 hover:-translate-y-1 sm:p-10">
                <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-[0.25] bg-gradient-to-r from-brand-500 to-cinnabar-500 transition-transform duration-700 group-hover:scale-x-100" aria-hidden />
                <div className="flex items-center justify-between">
                  <p className="eyebrow">{c.label}</p>
                  <span aria-hidden="true" data-n={c.n} className="stencil text-3xl text-ink/10 before:content-[attr(data-n)]" />
                </div>
                <h3 className="mt-5 text-xl font-bold leading-snug sm:text-2xl">{c.title}</h3>
                <p className="mt-4 leading-[1.7] text-ink-muted">{c.text}</p>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ============ Comment faisons-nous la différence ? — grille de 3 cartes ============ */
export async function Differences() {
  const t = await getTranslations("About");
  const items = [
    { n: "01", title: t("diff1Title"), text: t("diff1Text"), img: "/images/usine.webp" },
    { n: "02", title: t("diff2Title"), text: t("diff2Text"), img: "/images/equipe-usine.webp" },
    { n: "03", title: t("diff3Title"), text: t("diff3Text"), img: "/images/suivi-entrepot.webp" },
  ];
  return (
    <section className="py-20 sm:py-28" aria-labelledby="diff-title">
      <div className="container-site">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">NJ Global</p>
          <h2 id="diff-title" className="display mt-6 text-[2.6rem] leading-[0.95] text-ink sm:text-6xl lg:text-7xl">
            {t.rich("diffTitle", { m: mark })}
          </h2>
          <p className="mt-5 text-lg text-ink-muted">{t("diffSubtitle")}</p>
        </Reveal>

        <Stagger className="mt-14 grid gap-6 md:grid-cols-3">
          {items.map((it) => (
            <StaggerItem key={it.n}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-black/5 transition duration-500 hover:-translate-y-2 hover:shadow-[0_30px_60px_-25px_rgb(0_0_0/0.35)]">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={it.img} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <span className="stencil absolute left-5 top-5 rounded-lg bg-ink/85 px-3 py-1.5 text-lg text-brand-500 backdrop-blur">{it.n}</span>
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <h3 className="display text-4xl leading-none">{it.title}</h3>
                  <p className="mt-3 leading-[1.7] text-ink-muted">{it.text}</p>
                  <div className="mt-auto pt-6" aria-hidden>
                    <span className="block h-1 w-12 rounded-full bg-gradient-to-r from-brand-500 to-cinnabar-500 transition-all duration-500 group-hover:w-28" />
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
