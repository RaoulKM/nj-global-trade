import type { Metadata } from "next";
import Link from "next/link";
import { Flag, hasFlag } from "@/components/ui/Flag";
import { Plus } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Zones de livraison" };

export default async function Zones({ searchParams }: { searchParams: Promise<{ supprime?: string }> }) {
  await requireUser();
  const { supprime } = await searchParams;
  const items = await prisma.deliveryZone.findMany({ orderBy: [{ isHub: "desc" }, { order: "asc" }] });
  return (
    <>
      <PageHeader
        title="Zones de livraison"
        description="Pays affichés sur le globe 3D de l'accueil. Chaque zone reçoit une route animée depuis le point de départ."
        actions={<ButtonLink href="/zones/nouveau"><Plus className="size-4" aria-hidden /> Nouvelle zone</ButtonLink>}
      />
      {supprime && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Zone supprimée.</p>}
      <Card>
        {items.length === 0 ? (
          <EmptyState title="Aucune zone" text="Ajoutez d'abord le point de départ (ex : Guangzhou), puis les pays desservis." action={<ButtonLink href="/zones/nouveau">Ajouter une zone</ButtonLink>} />
        ) : (
          <ul className="divide-y divide-ink/10">
            {items.map((z) => (
              <li key={z.id}>
                <Link href={`/zones/${z.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-brand-50">
                  {hasFlag(z.code) ? (
                    <Flag code={z.code} label="" className="h-6 w-8 shrink-0" />
                  ) : (
                    <span className="flex h-6 w-8 shrink-0 items-center justify-center">
                      <span className={`size-3 rounded-full ${z.isHub ? "bg-brand-500 ring-4 ring-brand-100" : "bg-cinnabar-500"}`} aria-hidden />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="font-bold text-ink">{z.countryFr}</span>
                    {z.city && <span className="text-ink/65"> · {z.city}</span>}
                  </span>
                  <span className="hidden font-mono text-xs text-ink/65 sm:inline">{z.latitude.toFixed(2)}, {z.longitude.toFixed(2)}</span>
                  {z.isHub && <Badge tone="gold">Point de départ</Badge>}
                  {!z.published && <Badge tone="dark">Masquée</Badge>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
