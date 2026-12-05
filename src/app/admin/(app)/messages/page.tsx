import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { FilterTabs, Pager, SearchBox } from "@/components/admin/ListControls";
import { Badge, Card, EmptyState, PageHeader, relativeFr, Avatar, countryLabel } from "@/components/admin/ui";
import { MESSAGE_STATUS, type MessageStatusKey } from "@/lib/admin/labels";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Messages" };
const PER_PAGE = 25;

export default async function Messages({ searchParams }: { searchParams: Promise<{ statut?: string; q?: string; page?: string; supprime?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const status = (["NEW", "READ", "ARCHIVED"] as const).find((s) => s === sp.statut);
  const q = sp.q?.trim();
  const page = Math.max(1, Number(sp.page) || 1);
  const base: Prisma.ContactMessageWhereInput = q
    ? { OR: ["name", "email", "message", "phone", "country"].map((f) => ({ [f]: { contains: q, mode: "insensitive" } })) }
    : {};
  // Par défaut on masque les archivés
  const where = { ...base, ...(status ? { status } : { status: { not: "ARCHIVED" as const } }) };

  const [items, total, counts] = await Promise.all([
    prisma.contactMessage.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    prisma.contactMessage.count({ where }),
    prisma.contactMessage.groupBy({ by: ["status"], where: base, _count: { _all: true } }),
  ]);
  const c = Object.fromEntries(counts.map((x) => [x.status, x._count._all])) as Record<string, number>;
  const href = (s?: string, p?: number) => {
    const u = new URLSearchParams();
    if (s) u.set("statut", s);
    if (q) u.set("q", q);
    if (p && p > 1) u.set("page", String(p));
    return `/messages${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Messages"
        description="Messages envoyés depuis le formulaire de contact. Répondez par email directement depuis le dashboard."
        actions={
          <a href={["/export", "messages"].join("/")} download className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-ink/15 bg-white px-4 text-sm font-bold hover:bg-neutral-50">
            <Download className="size-4" aria-hidden /> Exporter (CSV)
          </a>
        }
      />
      {sp.supprime && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Message supprimé.</p>}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          current={status ?? "ALL"}
          tabs={[
            { key: "ALL", label: "Boîte de réception", count: (c.NEW ?? 0) + (c.READ ?? 0), href: href() },
            { key: "NEW", label: "Non lus", count: c.NEW ?? 0, href: href("NEW") },
            { key: "READ", label: "Lus", count: c.READ ?? 0, href: href("READ") },
            { key: "ARCHIVED", label: "Archivés", count: c.ARCHIVED ?? 0, href: href("ARCHIVED") },
          ]}
        />
        <SearchBox q={q} placeholder="Nom, email, contenu…" hidden={{ statut: status }} />
      </div>
      <Card>
        {items.length === 0 ? (
          <EmptyState title={q ? "Aucun message ne correspond" : "Aucun message"} text="Les messages du formulaire de contact du site apparaîtront ici." />
        ) : (
          <>
            <ul className="divide-y divide-[#f0ebe0]">
              {items.map((m) => (
                <li key={m.id}>
                  <Link href={`/messages/${m.id}`} className={cn("flex gap-4 px-5 py-4 transition hover:bg-[#faf6ec]", m.status === "NEW" && "bg-[#fffaf0]")}>
                    <span className="relative h-fit">
                      <Avatar name={m.name} size="lg" />
                      {m.status === "NEW" && <span className="absolute right-0 top-0 size-3 rounded-full bg-cinnabar-500 ring-2 ring-white" aria-hidden />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span className={cn("text-ink", m.status === "NEW" ? "font-extrabold" : "font-semibold")}>{m.name}</span>
                        <span className="text-xs text-ink/65">{relativeFr(m.createdAt)}</span>
                      </span>
                      <span className="block truncate text-sm text-ink/65">{m.country ? `${countryLabel(m.country)} · ` : ""}{m.email}</span>
                      <span className="mt-1 line-clamp-2 block text-sm text-ink/75">{m.message}</span>
                    </span>
                    <span className="hidden shrink-0 sm:block"><Badge tone={MESSAGE_STATUS[m.status as MessageStatusKey].tone}>{MESSAGE_STATUS[m.status as MessageStatusKey].label}</Badge></span>
                  </Link>
                </li>
              ))}
            </ul>
            <Pager page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => href(status, p)} />
          </>
        )}
      </Card>
    </>
  );
}
