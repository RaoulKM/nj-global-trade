import { alternates } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, MessageCircle } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { ButtonLink, PageHero, SimpleMarkdown, StatusBadge } from "@/components/ui";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { Reveal, Stagger, StaggerItem, mark } from "@/components/motion";
import { getServiceBySlug, getServices, getSettings } from "@/lib/data";
import { serviceHref } from "@/lib/service-href";
import { whatsappLink } from "@/lib/whatsapp";
import { tr } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 60;
export const dynamicParams = true; // un service créé dans le dashboard est servi sans rebuild

export async function generateStaticParams() {
  const services = await getServices();
  return routing.locales.flatMap((locale) =>
    services.filter((s) => s.hasPage).map((s) => ({ locale, slug: s.slug })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};
  return {
    alternates: alternates(locale, `/services/${slug}`),
    title: tr(service, "title", locale),
    description: tr(service, "short", locale),
    openGraph: service.image ? { images: [service.image] } : undefined,
  };
}

export default async function ServicePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const [service, services, settings, t, tn] = await Promise.all([
    getServiceBySlug(slug),
    getServices(),
    getSettings(),
    getTranslations("Services"),
    getTranslations("Nav"),
  ]);
  if (!service || !service.hasPage) notFound();

  const title = tr(service, "title", locale);
  const content = tr(service, "content", locale);
  const others = services.filter((s) => s.id !== service.id);
  const statusLabel = { ACTIVE: t("statusActive"), DEVELOPING: t("statusDeveloping"), FUTURE: t("statusFuture") }[service.status];

  return (
    <>
      <PageHero
        title={title}
        subtitle={tr(service, "short", locale)}
        crumbs={[{ label: tn("home"), href: "/" }, { label: tn("services"), href: "/services" }, { label: title }]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <article>
            {service.status !== "ACTIVE" && (
              <Reveal className="mb-6">
                <StatusBadge status={service.status} label={statusLabel} />
                <p className="mt-3 text-ink-subtle">{t("comingSoon")}</p>
              </Reveal>
            )}
            {service.image && (
              <Reveal className="mb-10">
                <div className="relative aspect-[16/8] overflow-hidden rounded-3xl bg-cream shadow-card">
                  <Image src={service.image} alt={title} fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" priority />
                </div>
              </Reveal>
            )}
            <Reveal delay={0.1}>
              <SimpleMarkdown content={content} />
            </Reveal>
          </article>

          {/* Encadré d'action collant */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal direction="left">
              <div className="tone-dark rounded-3xl bg-ink p-8 text-white">
                <span className="flex size-14 rotate-45 items-center justify-center rounded-xl bg-brand-500">
                  <ServiceIcon name={service.icon} className="size-7 -rotate-45 text-ink" />
                </span>
                <h2 className="mt-7 text-2xl font-bold text-white">{t("ctaTitle")}</h2>
                <p className="mt-3 text-white/80">{t("ctaText")}</p>
                <ButtonLink href={`/devis?service=${service.slug}`} className="mt-7 w-full">
                  {t("quote")}
                </ButtonLink>
                <a
                  href={whatsappLink(settings.whatsapp, `${locale === "en" ? "Hello, I'm interested in" : "Bonjour, je suis intéressé(e) par"} : ${title}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp py-3.5 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      {/* Autres services */}
      <section className="bg-cream py-16 sm:py-20">
        <div className="container-site">
          <Reveal>
            <h2 className="text-2xl font-bold sm:text-3xl">{t.rich("others", { m: mark })}</h2>
          </Reveal>
          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((s) => (
              <StaggerItem key={s.id}>
                <Link
                  href={serviceHref(s)}
                  className="group flex h-full flex-col rounded-2xl bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1"
                >
                  <span className="flex size-12 rotate-45 items-center justify-center rounded-xl bg-brand-500">
                    <ServiceIcon name={s.icon} className="size-6 -rotate-45 text-ink" />
                  </span>
                  <h3 className="mt-6 text-lg font-bold">{tr(s, "title", locale)}</h3>
                  <p className="mt-2 flex-1 text-sm">{tr(s, "short", locale)}</p>
                  <ArrowRight className="mt-4 size-5 text-brand-700 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
