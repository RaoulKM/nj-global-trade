import type { Metadata } from "next";
import Link from "next/link";
import { Download, Inbox, Paperclip, SearchX } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { FilterTabs, Pager, SearchBox } from "@/components/admin/ListControls";
import { Avatar, Badge, ButtonLink, Card, EmptyState, PageHeader, countryLabel, relativeFr } from "@/components/admin/ui";
import { DEVIS_STATUS, DEVIS_STATUS_KEYS, type DevisStatusKey } from "@/lib/admin/labels";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Devis" };

const PER_PAGE = 20;

type SP = { statut?: string; q?: string; page?: string; moi?: string; qualifie?: string; supprime?: string };

export default async function DevisList({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requireUser();
  const sp = await searchParams;
  const status = (DEVIS_STATUS_KEYS as string[]).includes(sp.statut ?? "") ? (sp.statut as DevisStatusKey) : undefined;
  const q = sp.q?.trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const base: Prisma.DevisRequestWhereInput = {
    ...(q && {
      OR: ["reference", "name", "company", "email", "whatsapp", "product", "country"].map((f) => ({ [f]: { contains: q, mode: "insensitive" } })),
    }),
    ...(sp.moi && { assignedToId: me.id }),
    ...(sp.qualifie && { qualified: true }),
  };
  const where = { ...base, ...(status && { status }) };

  const [items, total, counts] = await Promise.all([
    prisma.devisRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { service: { select: { titleFr: true } }, assignedTo: { select: { name: true } } },
    }),
    prisma.devisRequest.count({ where }),
    prisma.devisRequest.groupBy({ by: ["status"], where: base, _count: { _all: true } }),
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c._count._all])) as Record<string, number>;
  const all = Object.values(byStatus).reduce((a, b) => a + b, 0);

  const qs = (over: Partial<SP>) => {
    const p = new URLSearchParams();
    const merged = { statut: status, q, moi: sp.moi, qualifie: sp.qualifie, ...over };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, String(v)));
    const s = p.toString();
    return `/devis${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Demandes de devis"
        description="Chaque ligne, c'est un client qui compte sur vous. Ouvrez une demande pour lui répondre et suivre son projet."
        actions={
          <a href={`/export/devis${q ? `?q=${encodeURIComponent(q)}` : ""}`} download className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-ink/15 bg-white px-4 text-sm font-bold hover:bg-neutral-50">
            <Download className="size-4" aria-hidden /> Exporter (CSV)
          </a>
        }
      />
      {sp.supprime && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Demande supprimée.</p>}

      <div className="mb-4 space-y-3">
        <FilterTabs
          current={status ?? "ALL"}
          tabs={[
            { key: "ALL", label: "Toutes", count: all, href: qs({ statut: undefined, page: undefined }) },
            ...DEVIS_STATUS_KEYS.map((k) => ({ key: k, label: DEVIS_STATUS[k].label, count: byStatus[k] ?? 0, href: qs({ statut: k, page: undefined }) })),
          ]}
        />
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SearchBox q={q} placeholder="Nom, référence, produit, pays…" hidden={{ statut: status, moi: sp.moi, qualifie: sp.qualifie }} />
          <div className="flex flex-wrap gap-2 text-sm">
            <Link href={qs({ moi: sp.moi ? undefined : "1", page: undefined })} className={cn("rounded-full border px-3.5 py-1.5 font-bold", sp.moi ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink/70")}>
              Mes demandes{sp.moi && <span className="sr-only"> (filtre actif)</span>}
            </Link>
            <Link href={qs({ qualifie: sp.qualifie ? undefined : "1", page: undefined })} className={cn("rounded-full border px-3.5 py-1.5 font-bold", sp.qualifie ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink/70")}>
              Complètes uniquement{sp.qualifie && <span className="sr-only"> (filtre actif)</span>}
            </Link>
            {(q || sp.moi || sp.qualifie) && <Link href={qs({ q: undefined, moi: undefined, qualifie: undefined, page: undefined })} className="px-2 py-1.5 font-bold text-brand-700 hover:underline">Effacer les filtres</Link>}
          </div>
        </div>
      </div>

      <Card>
        {items.length === 0 ? (
          <EmptyState
            icon={q || status || sp.moi || sp.qualifie ? SearchX : Inbox}
            title={q || status || sp.moi || sp.qualifie ? "Aucune demande ne correspond" : "Pas encore de demande"}
            text={q || status ? "Modifiez la recherche ou les filtres." : "Les demandes envoyées depuis le formulaire de devis du site apparaîtront ici."}
            action={q || status ? <ButtonLink href="/devis" variant="secondary">Tout afficher</ButtonLink> : undefined}
          />
        ) : (
          <>
            {/* Tableau (ordinateur) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Demandes de devis</caption>
                <thead className="border-b border-[#ebe5d8] text-[13px] text-ink/60">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-bold">Client</th>
                    <th scope="col" className="px-3 py-3 font-bold">Son besoin</th>
                    <th scope="col" className="px-3 py-3 font-bold">Statut</th>
                    <th scope="col" className="px-3 py-3 font-bold">Qui s&apos;en occupe</th>
                    <th scope="col" className="px-5 py-3 text-right font-bold">Reçue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebe0]">
                  {items.map((d) => (
                    <tr key={d.id} className={cn("group relative transition hover:bg-[#faf6ec]", d.status === "NEW" && "bg-[#fffaf0]")}>
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-3">
                          <Avatar name={d.name} />
                          <span>
                            <Link href={`/devis/${d.id}`} className="font-bold text-ink after:absolute after:inset-0 hover:underline">
                              {d.name}
                            </Link>
                            <span className="block text-xs text-ink/60">{countryLabel(d.country)} · {d.reference}</span>
                          </span>
                        </span>
                      </td>
                      <td className="max-w-xs px-3 py-3.5">
                        <span className="line-clamp-1 text-ink/80">{d.product}</span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          {d.service && <Badge>{d.service.titleFr}</Badge>}
                          {d.qualified ? <Badge tone="green">Complète</Badge> : <Badge tone="gold">Infos à demander</Badge>}
                          {d.attachmentUrl && <Paperclip className="size-3.5 text-ink/65" aria-label="Pièce jointe" />}
                        </span>
                      </td>
                      <td className="px-3 py-3.5"><Badge tone={DEVIS_STATUS[d.status].tone}>{DEVIS_STATUS[d.status].label}</Badge></td>
                      <td className="px-3 py-3.5 text-ink/70">
                        {d.assignedTo ? (
                          <span className="flex items-center gap-2"><Avatar name={d.assignedTo.name} size="sm" />{d.assignedTo.name.split(" ")[0]}</span>
                        ) : (
                          <span className="text-ink/65">Personne encore</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right text-ink/65">{relativeFr(d.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Cartes (mobile) */}
            <ul className="divide-y divide-[#f0ebe0] md:hidden">
              {items.map((d) => (
                <li key={d.id}>
                  <Link href={`/devis/${d.id}`} className="flex gap-3 px-4 py-4 hover:bg-[#faf6ec]">
                    <Avatar name={d.name} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-3">
                        <span className="font-bold text-ink">{d.name}</span>
                        <Badge tone={DEVIS_STATUS[d.status].tone}>{DEVIS_STATUS[d.status].label}</Badge>
                      </span>
                      <span className="mt-0.5 block text-xs text-ink/60">{countryLabel(d.country)} · {relativeFr(d.createdAt)}</span>
                      <span className="mt-1.5 line-clamp-2 block text-sm text-ink/75">{d.product}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Pager page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => qs({ page: String(p) })} />
          </>
        )}
      </Card>
    </>
  );
}
