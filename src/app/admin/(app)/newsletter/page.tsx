import type { Metadata } from "next";
import { Download, Trash2, UserCheck, UserX } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { deleteSubscriberAction, toggleSubscriberAction } from "@/actions/admin/inbox";
import { ConfirmAction } from "@/components/admin/Confirm";
import { FilterTabs, Pager, SearchBox } from "@/components/admin/ListControls";
import { Badge, Card, EmptyState, PageHeader, buttonCls, dateFr } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Newsletter" };
const PER_PAGE = 50;

export default async function Newsletter({ searchParams }: { searchParams: Promise<{ q?: string; statut?: string; page?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim();
  const page = Math.max(1, Number(sp.page) || 1);
  const base: Prisma.NewsletterSubscriberWhereInput = q ? { email: { contains: q, mode: "insensitive" } } : {};
  const filter = sp.statut === "inactifs" ? { active: false } : sp.statut === "tous" ? {} : { active: true };
  const where = { ...base, ...filter };
  const [items, total, active, inactive] = await Promise.all([
    prisma.newsletterSubscriber.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    prisma.newsletterSubscriber.count({ where }),
    prisma.newsletterSubscriber.count({ where: { ...base, active: true } }),
    prisma.newsletterSubscriber.count({ where: { ...base, active: false } }),
  ]);
  const current = sp.statut === "inactifs" ? "inactifs" : sp.statut === "tous" ? "tous" : "actifs";
  const href = (s: string, p?: number) => {
    const u = new URLSearchParams();
    if (s !== "actifs") u.set("statut", s);
    if (q) u.set("q", q);
    if (p && p > 1) u.set("page", String(p));
    return `/newsletter${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="Inscrits via le pied de page du site. Exportez la liste pour l'importer dans votre outil d'emailing (Brevo, Mailchimp…)."
        actions={
          <a href={["/export", "newsletter"].join("/")} download className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-500 px-4 text-sm font-bold text-ink hover:bg-brand-400">
            <Download className="size-4" aria-hidden /> Exporter les actifs (CSV)
          </a>
        }
      />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          current={current}
          tabs={[
            { key: "actifs", label: "Actifs", count: active, href: href("actifs") },
            { key: "inactifs", label: "Désinscrits", count: inactive, href: href("inactifs") },
            { key: "tous", label: "Tous", count: active + inactive, href: href("tous") },
          ]}
        />
        <SearchBox q={q} placeholder="Rechercher un email…" hidden={{ statut: current === "actifs" ? undefined : current }} />
      </div>
      <Card>
        {items.length === 0 ? (
          <EmptyState title="Aucun inscrit" text="Les inscriptions à la newsletter depuis le site apparaîtront ici." />
        ) : (
          <>
            <ul className="divide-y divide-ink/10">
              {items.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{s.email}</span>
                    <span className="text-xs text-ink/65">Inscrit le {dateFr(s.createdAt, false)} · {s.locale.toUpperCase()}</span>
                  </span>
                  <Badge tone={s.active ? "green" : "neutral"}>{s.active ? "Actif" : "Désinscrit"}</Badge>
                  <form action={toggleSubscriberAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className={buttonCls("ghost", "sm")} aria-label={s.active ? `Désinscrire ${s.email}` : `Réactiver ${s.email}`}>
                      {s.active ? <UserX className="size-4" aria-hidden /> : <UserCheck className="size-4" aria-hidden />}
                      {s.active ? "Désinscrire" : "Réactiver"}
                    </button>
                  </form>
                  <ConfirmAction
                    action={deleteSubscriberAction}
                    hidden={{ id: s.id }}
                    variant="ghost"
                    size="sm"
                    icon={<Trash2 className="size-4" aria-hidden />}
                    label={<span className="sr-only">Supprimer {s.email}</span>}
                    title="Supprimer cet inscrit ?"
                    text={`${s.email} sera définitivement retiré de la liste (droit à l'effacement).`}
                  />
                </li>
              ))}
            </ul>
            <Pager page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => href(current, p)} />
          </>
        )}
      </Card>
    </>
  );
}
