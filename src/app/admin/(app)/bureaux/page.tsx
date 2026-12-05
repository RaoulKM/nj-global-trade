import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Plus } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Bureaux" };

export default async function Offices({ searchParams }: { searchParams: Promise<{ supprime?: string }> }) {
  await requireUser();
  const { supprime } = await searchParams;
  const items = await prisma.office.findMany({ orderBy: [{ isMain: "desc" }, { order: "asc" }] });
  return (
    <>
      <PageHeader
        title="Bureaux"
        description="Adresses affichées dans Contact, le pied de page et la carte intégrée (avec l'heure locale)."
        actions={<ButtonLink href="/bureaux/nouveau"><Plus className="size-4" aria-hidden /> Nouveau bureau</ButtonLink>}
      />
      {supprime && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Bureau supprimé.</p>}
      {items.length === 0 ? (
        <Card><EmptyState title="Aucun bureau" action={<ButtonLink href="/bureaux/nouveau">Ajouter un bureau</ButtonLink>} /></Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((o) => (
            <li key={o.id}>
              <Link href={`/bureaux/${o.id}`} className="block h-full rounded-2xl border border-ink/10 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-ink text-brand-500"><MapPin className="size-5" aria-hidden /></span>
                  <span className="flex flex-wrap justify-end gap-1.5">
                    {o.isMain && <Badge tone="gold">Siège</Badge>}
                    {!o.published && <Badge tone="dark">Masqué</Badge>}
                    {o.latitude == null && <Badge tone="red">Sans position GPS</Badge>}
                  </span>
                </div>
                <p className="mt-4 font-bold text-ink">{o.city} · {o.country}</p>
                <p className="mt-1 line-clamp-2 text-sm text-ink/65">{o.address}</p>
                {o.timezone && <p className="mt-2 text-xs text-ink/65">Fuseau : {o.timezone}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
