import { alternates } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { RealisationBadges } from "@/components/home/RealisationsCarousel";
import { Briefcase, CalendarDays, MapPin } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { ButtonLink, PageHero } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { getRealisationBySlug, getRealisations } from "@/lib/data";
import { formatDate, tr } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const items = await getRealisations();
  return routing.locales.flatMap((locale) => items.map((r) => ({ locale, slug: r.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = await getRealisationBySlug(slug);
  if (!item) return {};
  return {
    alternates: alternates(locale, `/realisations/${slug}`),
    title: tr(item, "title", locale),
    description: tr(item, "excerpt", locale),
    openGraph: { images: [item.coverImage] },
  };
}

export default async function RealisationPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [item, t, tn] = await Promise.all([
    getRealisationBySlug(slug),
    getTranslations("Realisations"),
    getTranslations("Nav"),
  ]);
  if (!item) notFound();

  const title = tr(item, "title", locale);
  const description = tr(item, "description", locale);

  return (
    <>
      <PageHero
        title={title}
        subtitle={tr(item, "excerpt", locale)}
        crumbs={[{ label: tn("home"), href: "/" }, { label: tn("realisations"), href: "/realisations" }, { label: title }]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div>
            <Reveal>
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border-2 border-brand-500 bg-white shadow-card sm:aspect-[16/10]">
                <Image src={item.coverImage} alt={title} fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-contain" priority />
              </div>
              <RealisationBadges item={item} className="mt-5" />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-10 space-y-5 text-lg leading-relaxed">
                {description.split(/\n{2,}/).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Reveal>

            {item.images.length > 0 && (
              <>
                <h2 className="mt-14 text-2xl font-bold">{t("gallery")}</h2>
                <Stagger className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
                  {item.images.map((img) => (
                    <StaggerItem key={img.id}>
                      <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream">
                        <Image src={img.url} alt={img.alt || title} fill sizes="(max-width: 768px) 50vw, 20vw" className="object-cover transition duration-700 hover:scale-110" />
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>
              </>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <Reveal direction="left">
              <ul className="space-y-5 rounded-3xl bg-cream p-8">
                <li className="flex items-start gap-4">
                  <MapPin className="mt-0.5 size-6 shrink-0 text-brand-700" />
                  <div>
                    <p className="text-sm text-ink-subtle">{t("location")}</p>
                    <p className="font-semibold text-ink">{item.location}</p>
                  </div>
                </li>
                {item.service && (
                  <li className="flex items-start gap-4">
                    <Briefcase className="mt-0.5 size-6 shrink-0 text-brand-700" />
                    <div>
                      <p className="text-sm text-ink-subtle">{t("service")}</p>
                      {item.service.hasPage ? (
                        <Link href={`/services/${item.service.slug}`} className="font-semibold text-ink underline-offset-4 hover:underline">
                          {tr(item.service, "title", locale)}
                        </Link>
                      ) : (
                        <p className="font-semibold text-ink">{tr(item.service, "title", locale)}</p>
                      )}
                    </div>
                  </li>
                )}
                {item.date.getTime() > 0 && (
                  <li className="flex items-start gap-4">
                    <CalendarDays className="mt-0.5 size-6 shrink-0 text-brand-700" />
                    <p className="pt-2.5 font-semibold text-ink">{formatDate(item.date, locale)}</p>
                  </li>
                )}
              </ul>
            </Reveal>
            <Reveal direction="left" delay={0.1}>
              <div className="tone-dark rounded-3xl bg-ink p-8 text-white">
                <h2 className="text-xl font-bold text-white">{t("similar")}</h2>
                <ButtonLink href={item.service ? `/devis?service=${item.service.slug}` : "/devis"} className="mt-6 w-full">
                  {tn("quote")}
                </ButtonLink>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}
