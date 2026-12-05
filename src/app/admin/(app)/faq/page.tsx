import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqList({ searchParams }: { searchParams: Promise<{ supprime?: string }> }) {
  await requireUser();
  const { supprime } = await searchParams;
  const items = await prisma.faq.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader
        title="FAQ"
        description="Questions fréquentes : les 4 premières apparaissent sur l'accueil, toutes sur la page FAQ."
        actions={<ButtonLink href="/faq/nouveau"><Plus className="size-4" aria-hidden /> Nouvelle question</ButtonLink>}
      />
      {supprime && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Question supprimée.</p>}
      <Card>
        {items.length === 0 ? (
          <EmptyState title="Aucune question" action={<ButtonLink href="/faq/nouveau">Ajouter une question</ButtonLink>} />
        ) : (
          <ol className="divide-y divide-ink/10">
            {items.map((f, i) => (
              <li key={f.id}>
                <Link href={`/faq/${f.id}`} className="flex items-start gap-4 px-5 py-4 transition hover:bg-brand-50">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink/5 text-sm font-bold text-ink/65">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink">{f.questionFr}</span>
                      {i < 4 && f.published && <Badge tone="gold">Sur l&apos;accueil</Badge>}
                      {!f.published && <Badge tone="dark">Masquée</Badge>}
                    </span>
                    <span className="mt-0.5 line-clamp-1 block text-sm text-ink/65">{f.answerFr}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </>
  );
}
