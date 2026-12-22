import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Plus, Tag } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { ViewToggle } from "@/components/admin/ListControls";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { activePromo } from "@/lib/promo";
import { HOME_OFFERS_MAX, OFFER_CATEGORIES } from "@/lib/offer-categories";

const categoryLabel = (key: string) => OFFER_CATEGORIES.find((c) => c.key === key)?.titleFr ?? "Autres formules";

export const metadata: Metadata = { title: "Formules & tarifs" };

export default async function OffersList({ searchParams }: { searchParams: Promise<{ supprime?: string; vue?: string }> }) {
  await requireUser();
  const { supprime, vue } = await searchParams;
  const table = vue === "tableau";
  const items = await prisma.offer.findMany({ orderBy: { order: "asc" } });
  const onHome = items.filter((o) => o.showOnHome && o.published).length;
  return (
    <>
      <PageHeader
        title="Formules & tarifs"
        description={`Les prix affichés sur le site. L'accueil montre ${HOME_OFFERS_MAX} formules (en ce moment : ${onHome}), la page Tarifs les montre toutes, rangées par rubrique. Changez un prix ici : le site est mis à jour tout de suite.`}
        actions={
          <ButtonLink href="/tarifs/nouveau">
            <Plus className="size-4" aria-hidden /> Nouvelle formule
          </ButtonLink>
        }
      />
      {supprime && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Formule supprimée.</p>}
      {items.length === 0 ? (
        <Card>
          <EmptyState icon={Tag} title="Pas encore de formule" text="Ajoutez vos offres avec leur prix : elles apparaîtront sur la page Tarifs du site." action={<ButtonLink href="/tarifs/nouveau">Créer une formule</ButtonLink>} />
        </Card>
      ) : (
        <>
        <ViewToggle base="/tarifs" table={table} />
        {table ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Formules et tarifs</caption>
                <thead className="border-b border-[#ebe5d8] text-[13px] text-ink/60">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-bold">Formule</th>
                    <th scope="col" className="px-3 py-3 font-bold">Prix</th>
                    <th scope="col" className="hidden px-3 py-3 font-bold lg:table-cell">Durée</th>
                    <th scope="col" className="hidden px-5 py-3 font-bold sm:table-cell">État</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebe0]">
                  {items.map((o) => {
                    const promo = activePromo(o, "fr");
                    return (
                      <tr key={o.id} className={cn("group relative transition hover:bg-[#faf6ec]", !o.published && "text-ink/60")}>
                        <td className="px-5 py-3.5">
                          <span className="flex items-center gap-3">
                            <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", o.highlighted ? "bg-brand-500 text-ink" : "bg-brand-100 text-brand-800")}>
                              <ServiceIcon name={o.icon} className="size-[18px]" aria-hidden />
                            </span>
                            <span className="min-w-0">
                              <Link href={`/tarifs/${o.id}`} className="font-bold text-ink after:absolute after:inset-0 hover:underline">
                                {o.titleFr}
                              </Link>
                              <span className="block text-xs text-ink/55">{categoryLabel(o.category)}</span>
                            </span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5">
                          {promo ? (
                            <span className="flex items-center gap-2">
                              <span className="font-extrabold text-cinnabar-700">{o.promoPriceFr}</span>
                              <span className="text-xs text-ink/50 line-through">{o.priceFr}</span>
                            </span>
                          ) : (
                            <span className="font-extrabold text-ink">{o.priceFr}</span>
                          )}
                          {o.priceNoteFr && <span className="block text-xs text-ink/55">{o.priceNoteFr}</span>}
                        </td>
                        <td className="hidden px-3 py-3.5 text-ink/65 lg:table-cell">{o.durationFr || <span className="text-ink/30">—</span>}</td>
                        <td className="hidden px-5 py-3.5 sm:table-cell">
                          <span className="flex flex-wrap gap-1.5">
                            {!o.published && <Badge>Masquée</Badge>}
                            {o.highlighted && <Badge tone="dark">Mise en avant</Badge>}
                            {o.showOnHome && o.published && <Badge tone="gold">Accueil</Badge>}
                            {o.badgeFr && <Badge tone="gold">{o.badgeFr}</Badge>}
                            {promo && <Badge tone="red">{promo.percent ? `−${promo.percent} %` : "Promo"}</Badge>}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {items.map((o) => (
            <li key={o.id}>
              <Link
                href={`/tarifs/${o.id}`}
                className={cn(
                  "flex h-full flex-col rounded-[22px] border bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgb(60_40_0/0.22)]",
                  o.highlighted ? "border-brand-500 ring-2 ring-brand-500/30" : "border-[#ebe5d8]",
                  !o.published && "opacity-70",
                )}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-800">
                    <ServiceIcon name={o.icon} className="size-5" aria-hidden />
                  </span>
                  <span className="flex flex-wrap justify-end gap-1.5">
                    {o.badgeFr && <Badge tone="gold">{o.badgeFr}</Badge>}
                    {o.highlighted && <Badge tone="dark">Mise en avant</Badge>}
                    {o.showOnHome && o.published && <Badge tone="gold">Accueil</Badge>}
                    {!o.published && <Badge>Masquée</Badge>}
                  </span>
                </span>
                <span className="mt-3 text-xs font-bold uppercase tracking-wider text-ink/50">{categoryLabel(o.category)}</span>
                <span className="mt-0.5 text-[17px] font-extrabold text-ink">{o.titleFr}</span>
                <span className="mt-1 line-clamp-2 text-sm text-ink/65">{o.descFr}</span>
                <span className="mt-auto pt-4">
                  {activePromo(o, "fr") ? (
                    <>
                      <span className="block text-sm text-ink/60 line-through">{o.priceFr}</span>
                      <span className="flex items-center gap-2">
                        <span className="text-[26px] font-extrabold leading-none tracking-[-0.02em] text-cinnabar-700">{o.promoPriceFr}</span>
                        <Badge tone="red">{activePromo(o, "fr")?.percent ? `−${activePromo(o, "fr")?.percent} %` : "Promo"}</Badge>
                      </span>
                    </>
                  ) : (
                    <span className="block text-[26px] font-extrabold leading-none tracking-[-0.02em] text-ink">{o.priceFr}</span>
                  )}
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-3 text-[13px] text-ink/65">
                    {o.priceNoteFr && <span>{o.priceNoteFr}</span>}
                    {o.durationFr && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" aria-hidden /> {o.durationFr}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        )}
        </>
      )}
    </>
  );
}
