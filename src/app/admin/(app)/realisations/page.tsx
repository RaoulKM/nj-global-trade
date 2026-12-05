import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Réalisations" };

export default async function Realisations({ searchParams }: { searchParams: Promise<{ supprime?: string }> }) {
  await requireUser();
  const { supprime } = await searchParams;
  const items = await prisma.realisation.findMany({
    orderBy: [{ order: "asc" }, { date: "desc" }],
    include: { service: { select: { titleFr: true } }, _count: { select: { images: true } } },
  });
  return (
    <>
      <PageHeader
        title="Réalisations"
        description="Projets affichés sur l'accueil (si « À la une ») et dans la page Réalisations, classés par pôle."
        actions={<ButtonLink href="/realisations/nouveau"><Plus className="size-4" aria-hidden /> Nouvelle réalisation</ButtonLink>}
      />
      {supprime && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Réalisation supprimée.</p>}
      {items.length === 0 ? (
        <Card><EmptyState title="Aucune réalisation" text="Ajoutez votre premier projet livré pour rassurer les visiteurs." action={<ButtonLink href="/realisations/nouveau">Ajouter un projet</ButtonLink>} /></Card>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((r) => (
            <li key={r.id}>
              <Link href={`/realisations/${r.id}`} className="group block overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md">
                <div className="relative aspect-[16/10] bg-neutral-100">
                  <Image src={r.coverImage} alt="" fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {!r.published && <Badge tone="dark">Brouillon</Badge>}
                    {r.featured && <Badge tone="red">À la une</Badge>}
                    {r.slug.startsWith("exemple-") && <Badge tone="gold">Exemple à remplacer</Badge>}
                  </div>
                </div>
                <div className="p-4">
                  <p className="font-bold text-ink group-hover:underline">{r.titleFr}</p>
                  <p className="mt-0.5 text-sm text-ink/65">{r.location}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.service && <Badge tone="gold">{r.service.titleFr}</Badge>}
                    <Badge>{r._count.images} image(s) en galerie</Badge>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
