import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, ButtonLink, Card, PageHeader } from "@/components/admin/ui";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { SERVICE_STATUS } from "@/lib/admin/labels";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Services" };

export default async function Services({ searchParams }: { searchParams: Promise<{ supprime?: string }> }) {
  await requireUser();
  const { supprime } = await searchParams;
  const items = await prisma.service.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { realisations: true, devis: true } } } });
  return (
    <>
      <PageHeader
        title="Services"
        description="Les pôles d'activité : cartes de l'accueil, page Services et pages détail."
        actions={<ButtonLink href="/services/nouveau"><Plus className="size-4" aria-hidden /> Nouveau service</ButtonLink>}
      />
      {supprime && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Service supprimé.</p>}
      <Card>
        <ul className="divide-y divide-ink/10">
          {items.map((s) => (
            <li key={s.id}>
              <Link href={`/services/${s.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-brand-50">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink text-brand-500">
                  <ServiceIcon name={s.icon} className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-ink">{s.titleFr}</span>
                    <Badge tone={SERVICE_STATUS[s.status].tone}>{SERVICE_STATUS[s.status].label}</Badge>
                    {!s.published && <Badge tone="dark">Masqué</Badge>}
                    {!s.hasPage && <Badge>Sans page détail</Badge>}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-ink/65">{s.shortFr}</span>
                </span>
                <span className="hidden shrink-0 text-right text-xs text-ink/65 sm:block">
                  {s._count.devis} devis<br />{s._count.realisations} réalisation(s)
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
