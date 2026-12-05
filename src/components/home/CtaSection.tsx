import { ArrowRight, MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Magnetic, Reveal } from "@/components/motion";
import { BrushText, Seal } from "@/components/ui/Chinese";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/whatsapp";

/** Appel à l'action : grand bloc or, sceau vermillon, calligraphie 贸易 (« commerce ») */
export async function CtaSection() {
  const [t, settings] = await Promise.all([getTranslations("Cta"), getSettings()]);
  return (
    <section className="py-20 sm:py-28" aria-labelledby="cta-title">
      <div className="container-site">
        <Reveal scale={0.96} direction="none">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-300 via-brand-500 to-brand-600 px-7 py-16 sm:px-14 sm:py-20">
            <div className="corrugated-light absolute inset-0" aria-hidden />
            <BrushText text="贸易" className="pointer-events-none absolute -bottom-8 -right-4 h-44 text-ink/[0.08] sm:h-64" />
            <Seal className="absolute right-8 top-8 hidden size-24 rotate-[-12deg] lg:block" />

            <div className="relative grid items-end gap-10 xl:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="inline-flex items-center gap-3 text-[13px] font-extrabold uppercase tracking-[0.22em] text-ink">
                  <span className="h-[3px] w-8 rounded-full bg-ink" aria-hidden />
                  {t("eyebrow")}
                </p>
                <h2 id="cta-title" className="display mt-6 max-w-3xl text-[2.6rem] leading-[0.95] text-ink sm:text-6xl lg:text-7xl">
                  {t("title")}
                </h2>
                <p className="mt-5 text-lg font-medium text-ink/80">{t("text")}</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row xl:justify-end">
                <Magnetic className="block">
                  <Link
                    href="/devis"
                    className="group flex items-center justify-center gap-3 whitespace-nowrap rounded-xl bg-ink px-8 py-4 text-base font-extrabold text-white shadow-[0_20px_40px_-20px_rgb(0_0_0/0.8)] transition hover:bg-ink-700"
                  >
                    {t("button")}
                    <ArrowRight className="size-5 text-brand-500 transition-transform group-hover:translate-x-1" aria-hidden />
                  </Link>
                </Magnetic>
                <a
                  href={whatsappLink(settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-xl border-2 border-ink px-7 py-3.5 font-bold text-ink transition hover:bg-ink hover:text-white"
                >
                  <MessageCircle className="size-5" aria-hidden /> WhatsApp
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
