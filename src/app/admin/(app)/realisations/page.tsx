import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { FilterTabs } from "@/components/admin/ListControls";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Réalisations" };

export default async function Realisations({ searchParams }: { searchParams: Promise<{ supprime?: string; vue?: string }> }) {
  await requireUser();
  const { supprime, vue } = await searchParams;
  const table = vue === "tableau";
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
        <>
        <div className="mb-5">
          <FilterTabs
            current={table ? "tableau" : "cartes"}
            tabs={[
              { key: "cartes", label: "Cartes", href: "/realisations" },
              { key: "tableau", label: "Tableau", href: "/realisations?vue=tableau" },
            ]}
          />
        </div>
        {table ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Réalisations</caption>
                <thead className="border-b border-[#ebe5d8] text-[13px] text-ink/60">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-bold">Projet</th>
                    <th scope="col" className="hidden px-3 py-3 font-bold sm:table-cell">Pôle</th>
                    <th scope="col" className="px-3 py-3 font-bold">État</th>
                    <th scope="col" className="hidden px-5 py-3 text-right font-bold md:table-cell">Galerie</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebe0]">
                  {items.map((r) => (
                    <tr key={r.id} className="group relative transition hover:bg-[#faf6ec]">
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-3.5">
                          <span className="relative h-12 w-[4.5rem] shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                            <Image src={r.coverImage} alt="" fill sizes="72px" className="object-cover" />
                          </span>
                          <span className="min-w-0">
                            <Link href={`/realisations/${r.id}`} className="font-bold text-ink after:absolute after:inset-0 hover:underline">
                              {r.titleFr}
                            </Link>
                            <span className="block truncate text-xs text-ink/60">{r.location}</span>
                          </span>
                        </span>
                      </td>
                      <td className="hidden px-3 py-3 sm:table-cell">{r.service ? <Badge tone="gold">{r.service.titleFr}</Badge> : <span className="text-ink/40">—</span>}</td>
                      <td className="px-3 py-3">
                        <span className="flex flex-wrap gap-1.5">
                          {r.published ? <Badge>Publiée</Badge> : <Badge tone="dark">Brouillon</Badge>}
                          {r.featured && <Badge tone="red">À la une</Badge>}
                          {r.slug.startsWith("exemple-") && <Badge tone="gold">Exemple</Badge>}
                        </span>
                      </td>
                      <td className="hidden px-5 py-3 text-right tabular-nums text-ink/70 md:table-cell">{r._count.images} image{r._count.images > 1 ? "s" : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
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
      )}
    </>
  );
}
