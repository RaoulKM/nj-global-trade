import { ArrowRight, Check, Clock, MessageCircle } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal, Stagger, StaggerItem, mark } from "@/components/motion";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { getOffers, getSettings, type OfferData } from "@/lib/data";
import { cn, tr } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";
import { activePromo } from "@/lib/promo";
import { PromoCountdown } from "./PromoCountdown";

const isQuote = (o: OfferData) => /devis|quote/i.test(o.priceFr);

type Labels = { duration: string; cta: string; ctaQuote: string; was: string; save: string; promo: string };

function OfferCard({ o, locale, labels }: { o: OfferData; locale: string; labels: Labels }) {
  const features = (locale === "en" && o.featuresEn.length ? o.featuresEn : o.featuresFr).filter(Boolean);
  const badge = tr(o, "badge", locale);
  const note = tr(o, "priceNote", locale);
  const duration = tr(o, "duration", locale);
  const hot = o.highlighted;
  const promo = activePromo(o, locale);

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-[1.75rem] p-7 transition duration-300 hover:-translate-y-1",
        hot
          ? "tone-dark bg-ink text-white shadow-glow ring-2 ring-brand-500"
          : "bg-white text-ink ring-1 ring-ink/10 hover:shadow-[0_24px_50px_-24px_rgb(0_0_0/0.25)]",
      )}
    >
      {(badge || promo) && (
        <span className="absolute -top-3 left-7 flex gap-2">
          {promo && (
            <span className="rounded-full bg-cinnabar-500 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_6px_16px_-6px_rgb(226_65_46/0.8)]">
              {promo.percent ? `−${promo.percent} %` : labels.promo}
            </span>
          )}
          {badge && <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-ink">{badge}</span>}
        </span>
      )}
      <div className="flex items-center gap-3">
        <span className={cn("flex size-11 items-center justify-center rounded-2xl", hot ? "bg-brand-500 text-ink" : "bg-brand-100 text-brand-800")}>
          <ServiceIcon name={o.icon} className="size-5" aria-hidden />
        </span>
        <h3 className={cn("text-xl font-extrabold leading-tight", hot ? "text-white" : "text-ink")}>{tr(o, "title", locale)}</h3>
      </div>
      {tr(o, "desc", locale) && <p className={cn("mt-4 text-[15px] leading-relaxed", hot ? "text-white/80" : "text-ink-muted")}>{tr(o, "desc", locale)}</p>}

      <div className={cn("mt-6 border-t pt-5", hot ? "border-white/15" : "border-ink/10")}>
        {promo && (
          <div className={cn("mb-3 rounded-xl px-3 py-2 text-[13px] font-bold", hot ? "bg-cinnabar-500/15 text-cinnabar-400" : "bg-cinnabar-50 text-cinnabar-700")}>
            <span className="block">{promo.label ?? labels.promo}</span>
            {promo.endsAt && <PromoCountdown endsAt={promo.endsAt} locale={locale} className="block font-semibold opacity-90" />}
          </div>
        )}
        {promo && (
          <p className={cn("text-lg font-semibold line-through decoration-cinnabar-500 decoration-2", hot ? "text-white/55" : "text-ink-subtle")}>
            <span className="sr-only">{labels.was} </span>
            {promo.oldPrice}
          </p>
        )}
        <p className={cn("display text-[2.6rem] leading-none", hot ? "text-brand-500" : promo ? "text-cinnabar-700" : "text-ink")}>
          {promo ? promo.price : tr(o, "price", locale)}
        </p>
        {promo?.saving && (
          <p className={cn("mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[13px] font-extrabold", hot ? "bg-emerald-400/15 text-emerald-300" : "bg-emerald-50 text-emerald-800")}>
            {labels.save.replace("{amount}", promo.saving)}
          </p>
        )}
        <p className={cn("mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm", hot ? "text-white/75" : "text-ink-subtle")}>
          {note && !promo && <span>{note}</span>}
          {duration && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden />
              <span className="sr-only">{labels.duration} :</span>
              {duration}
            </span>
          )}
        </p>
      </div>

      {features.length > 0 && (
        <ul className="mt-6 space-y-2.5">
          {features.map((f) => (
            <li key={f} className={cn("flex items-start gap-2.5 text-[15px]", hot ? "text-white/90" : "text-ink-muted")}>
              <Check className={cn("mt-0.5 size-4 shrink-0", hot ? "text-brand-500" : "text-brand-700")} aria-hidden />
              {f}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-7">
        <Link
          href={`/devis?formule=${o.slug}`}
          className={cn(
            "group inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-extrabold transition",
            hot ? "btn-gold" : "bg-ink text-white hover:bg-ink-700",
          )}
        >
          {isQuote(o) ? labels.ctaQuote : labels.cta}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </article>
  );
}

/** Formules et tarifs (page /tarifs, page Services) */
export async function OffersSection({ withHeading = true, id = "tarifs" }: { withHeading?: boolean; id?: string }) {
  const [t, locale, offers, settings] = await Promise.all([getTranslations("Offers"), getLocale(), getOffers(), getSettings()]);
  if (offers.length === 0) return null;
  const labels = { duration: t("duration"), cta: t("cta"), ctaQuote: t("ctaQuote"), was: t("was"), save: t("save"), promo: t("promo") };

  return (
    <section id={id} className="relative scroll-mt-24 overflow-hidden bg-cream py-20 sm:py-28" aria-labelledby={`${id}-title`}>
      <div className="pointer-events-none absolute -left-40 top-10 size-[28rem] rounded-full bg-brand-100" aria-hidden />
      <div className="container-site relative">
        {withHeading ? (
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2 id={`${id}-title`} className="display mt-6 text-[2.6rem] leading-[0.95] text-ink sm:text-6xl">
              {t.rich("title", { m: mark })}
            </h2>
            <p className="mt-6 text-lg text-ink-muted">{t("subtitle")}</p>
          </Reveal>
        ) : (
          <h2 id={`${id}-title`} className="sr-only">{t("eyebrow")}</h2>
        )}

        <Stagger className={cn("flex flex-wrap justify-center gap-6 pt-3", withHeading && "mt-14")}>
          {offers.map((o) => (
            <StaggerItem key={o.id} className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]">
              <OfferCard o={o} locale={locale} labels={labels} />
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <a
            href={whatsappLink(settings.whatsapp, t("whatsapp"))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-ink ring-1 ring-ink/10 hover:ring-ink/25"
          >
            <MessageCircle className="size-4 text-[#0e7a5f]" aria-hidden /> {t("whatsapp")}
          </a>
          <p className="max-w-xl text-sm text-ink-subtle">{t("note")}</p>
        </div>
      </div>
    </section>
  );
}
