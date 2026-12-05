import type { Metadata } from "next";
import Link from "next/link";
import { Plus, UserCircle } from "lucide-react";
import { Badge, ButtonLink, Card, PageHeader, relativeFr } from "@/components/admin/ui";
import { ROLE_LABEL } from "@/lib/admin/labels";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Utilisateurs" };

export default async function Users({ searchParams }: { searchParams: Promise<{ invite?: string; supprime?: string; erreur?: string }> }) {
  const me = await requireUser("ADMIN");
  const sp = await searchParams;
  const users = await prisma.user.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }], include: { _count: { select: { devisAssigned: true } } } });
  return (
    <>
      <PageHeader
        title="Utilisateurs"
        description="Administrateurs : tout le dashboard. Éditeurs : demandes et contenus, sans paramètres ni utilisateurs."
        actions={<ButtonLink href="/utilisateurs/nouveau"><Plus className="size-4" aria-hidden /> Inviter un utilisateur</ButtonLink>}
      />
      {sp.invite && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Invitation envoyée à {sp.invite}.</p>}
      {sp.supprime && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Utilisateur supprimé.</p>}
      {sp.erreur && <p role="alert" className="mb-4 rounded-xl bg-cinnabar-50 px-4 py-3 text-sm font-semibold text-cinnabar-700">{sp.erreur === "soi" ? "Vous ne pouvez pas supprimer votre propre compte." : "Il doit rester au moins un administrateur actif."}</p>}
      <Card>
        <ul className="divide-y divide-ink/10">
          {users.map((u) => (
            <li key={u.id}>
              <Link href={`/utilisateurs/${u.id}`} className="flex flex-wrap items-center gap-4 px-5 py-4 transition hover:bg-brand-50">
                <UserCircle className="size-10 shrink-0 text-ink/30" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-ink">{u.name}</span>
                    {u.id === me.id && <Badge>Vous</Badge>}
                    <Badge tone={u.role === "ADMIN" ? "dark" : "neutral"}>{ROLE_LABEL[u.role]}</Badge>
                    {!u.active && <Badge tone="red">Désactivé</Badge>}
                    {u.lockedUntil && u.lockedUntil > new Date() && <Badge tone="red">Bloqué (essais)</Badge>}
                  </span>
                  <span className="block truncate text-sm text-ink/65">{u.email}</span>
                </span>
                <span className="text-right text-xs text-ink/65">
                  {u.lastLogin ? `Connecté ${relativeFr(u.lastLogin)}` : "Jamais connecté"}
                  <br />{u._count.devisAssigned} devis suivi(s)
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
