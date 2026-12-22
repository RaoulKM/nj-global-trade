import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Plus } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { ViewToggle } from "@/components/admin/ListControls";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Bureaux" };

export default async function Offices({ searchParams }: { searchParams: Promise<{ supprime?: string; vue?: string }> }) {
  await requireUser();
  const { supprime, vue } = await searchParams;
  const table = vue === "tableau";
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
        <>
        <ViewToggle base="/bureaux" table={table} />
        {table ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Bureaux</caption>
                <thead className="border-b border-[#ebe5d8] text-[13px] text-ink/60">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-bold">Bureau</th>
                    <th scope="col" className="hidden px-3 py-3 font-bold md:table-cell">Adresse</th>
                    <th scope="col" className="hidden px-3 py-3 font-bold lg:table-cell">Fuseau</th>
                    <th scope="col" className="px-5 py-3 font-bold">État</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebe0]">
                  {items.map((o) => (
                    <tr key={o.id} className="group relative transition hover:bg-[#faf6ec]">
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ink text-brand-500"><MapPin className="size-[18px]" aria-hidden /></span>
                          <Link href={`/bureaux/${o.id}`} className="whitespace-nowrap font-bold text-ink after:absolute after:inset-0 hover:underline">
                            {o.city} · {o.country}
                          </Link>
                        </span>
                      </td>
                      <td className="hidden max-w-md px-3 py-3.5 text-ink/65 md:table-cell"><span className="line-clamp-2">{o.address}</span></td>
                      <td className="hidden whitespace-nowrap px-3 py-3.5 text-ink/65 lg:table-cell">{o.timezone || <span className="text-ink/30">—</span>}</td>
                      <td className="px-5 py-3.5">
                        <span className="flex flex-wrap gap-1.5">
                          {o.isMain && <Badge tone="gold">Siège</Badge>}
                          {o.published ? <Badge>Affiché</Badge> : <Badge tone="dark">Masqué</Badge>}
                          {o.latitude == null && <Badge tone="red">Sans position GPS</Badge>}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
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
      )}
    </>
  );
}
