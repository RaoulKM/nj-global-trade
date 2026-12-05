import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Mail, MessageCircle, Paperclip, PencilLine, RefreshCw, StickyNote, Trash2, UserCheck } from "lucide-react";
import { deleteDevisAction } from "@/actions/admin/devis";
import { ConfirmAction } from "@/components/admin/Confirm";
import { DevisNoteForm, DevisReply, DevisStatusForm } from "@/components/admin/DevisPanels";
import { Avatar, Badge, Card, CardHeader, PageHeader, countryLabel, dateFr, firstName, relativeFr } from "@/components/admin/ui";
import { DEVIS_STATUS, DEVIS_STATUS_KEYS } from "@/lib/admin/labels";
import { requireUser } from "@/lib/admin/session";
import { allTemplates } from "@/lib/admin/templates";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Demande de devis" };

const ACTIVITY_ICON = { status: RefreshCw, assign: UserCheck, note: StickyNote, email: Mail, whatsapp: MessageCircle } as const;

export default async function DevisDetail({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser();
  const { id } = await params;
  const [d, users] = await Promise.all([
    prisma.devisRequest.findUnique({
      where: { id },
      include: {
        service: { select: { titleFr: true } },
        activities: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
      },
    }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!d) notFound();

  const templates = allTemplates(d.locale, { name: d.name.split(" ")[0], reference: d.reference, product: d.product, sender: me.name });
  const rows: [string, string | null][] = [
    ["Besoin", d.product],
    ["Pôle", d.service?.titleFr ?? null],
    ["Quantité", d.quantity],
    ["Budget", d.budget],
    ["Destination", d.destination],
    ["Pays du client", countryLabel(d.country)],
    ["Entreprise", d.company],
    ["Langue", d.locale === "en" ? "Anglais" : "Français"],
  ];

  return (
    <>
      <PageHeader
        back={{ href: "/devis", label: "Toutes les demandes" }}
        title={d.name}
        avatar={<Avatar name={d.name} size="xl" className="hidden sm:inline-flex" />}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {d.country && <span className="text-sm font-semibold text-ink/70">{countryLabel(d.country)}</span>}
            <span className="font-mono text-sm font-bold text-ink/70">{d.reference}</span>
            <Badge tone={DEVIS_STATUS[d.status].tone}>{DEVIS_STATUS[d.status].label}</Badge>
            {d.qualified ? <Badge tone="green">Demande complète</Badge> : <Badge tone="gold">Infos à demander</Badge>}
            <span className="text-sm text-ink/65">a écrit {relativeFr(d.createdAt)}</span>
          </span>
        }
        actions={
          me.role === "ADMIN" ? (
            <ConfirmAction
              action={deleteDevisAction}
              hidden={{ id: d.id }}
              variant="ghost"
              icon={<Trash2 className="size-4" aria-hidden />}
              label="Supprimer"
              title="Supprimer cette demande ?"
              text={`La demande ${d.reference} et son historique seront définitivement supprimés.`}
            />
          ) : undefined
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader title={`Ce que ${firstName(d.name)} recherche`} />
            <dl className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
              {rows.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className={k === "Besoin" ? "sm:col-span-2" : undefined}>
                  <dt className="text-[13px] font-semibold text-ink/65">{k}</dt>
                  <dd className="mt-1 text-[15px] text-ink">{v}</dd>
                </div>
              ))}
              {d.details && (
                <div className="sm:col-span-2">
                  <dt className="text-[13px] font-semibold text-ink/65">Détails</dt>
                  <dd className="mt-1 whitespace-pre-wrap rounded-xl bg-neutral-50 p-4 text-[15px] leading-relaxed text-ink">{d.details}</dd>
                </div>
              )}
              {d.attachmentUrl && (
                <div className="sm:col-span-2">
                  <a href={d.attachmentUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-bold text-brand-700 hover:underline">
                    <Paperclip className="size-4" aria-hidden /> Voir la pièce jointe
                  </a>
                </div>
              )}
            </dl>
          </Card>

          <Card>
            <CardHeader title={`Répondre à ${firstName(d.name)}`} description="Les messages sont déjà prêts avec son prénom, sa référence et son besoin. Relisez, personnalisez, envoyez." />
            <div className="p-5">
              <DevisReply id={d.id} email={d.email} whatsapp={d.whatsapp} templates={templates} locale={d.locale} clientName={firstName(d.name)} />
            </div>
          </Card>

          <Card>
            <CardHeader title="L'histoire de cette demande" description="Qui a fait quoi, et quand. Les notes restent entre vous." />
            <div className="p-5">
              <DevisNoteForm id={d.id} />
              <ol className="mt-6 space-y-5 border-l-2 border-ink/10 pl-5">
                {d.activities.map((a) => {
                  const Icon = ACTIVITY_ICON[a.type as keyof typeof ACTIVITY_ICON] ?? PencilLine;
                  return (
                    <li key={a.id} className="relative">
                      <span className="absolute -left-[35px] top-0">
                        <Avatar name={a.user?.name ?? "NJ Global"} size="sm" />
                      </span>
                      <p className="flex items-center gap-1.5 text-xs text-ink/65">
                        <Icon className="size-3.5 text-ink/65" aria-hidden />
                        <span className="font-bold text-ink/75">{a.user?.name ?? "L'équipe"}</span> · {relativeFr(a.createdAt)}
                      </p>
                      <p className={`mt-1 whitespace-pre-wrap text-sm ${a.type === "note" ? "rounded-xl bg-brand-50 p-3 text-ink" : "text-ink/80"}`}>{a.message}</p>
                    </li>
                  );
                })}
                <li className="relative">
                  <span className="absolute -left-[31px] top-0 flex size-5 items-center justify-center rounded-full bg-brand-500">
                    <CheckCircle2 className="size-3 text-ink" aria-hidden />
                  </span>
                  <p className="text-xs text-ink/65">{dateFr(d.createdAt)}</p>
                  <p className="mt-1 text-sm text-ink/80">{firstName(d.name)} a envoyé sa demande depuis le site ({d.locale === "en" ? "version anglaise" : "version française"}).</p>
                </li>
              </ol>
            </div>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader title={`Joindre ${firstName(d.name)}`} />
            <div className="space-y-3 p-5 text-[15px]">
              <a href={`https://wa.me/${d.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-[#0e7a5f]/10 px-3 py-2.5 font-bold text-[#0b664f] hover:bg-[#0e7a5f]/15">
                <MessageCircle className="size-5" aria-hidden /> {d.whatsapp}
              </a>
              {d.email ? (
                <a href={`mailto:${d.email}?subject=${encodeURIComponent(`Votre demande ${d.reference}`)}`} className="flex items-center gap-3 rounded-xl bg-ink/5 px-3 py-2.5 font-bold text-ink hover:bg-ink/10 break-all">
                  <Mail className="size-5 shrink-0" aria-hidden /> {d.email}
                </a>
              ) : (
                <p className="text-sm text-ink/65">Pas d&apos;email renseigné.</p>
              )}
            </div>
          </Card>
          <Card>
            <CardHeader title="Où en est-on ?" />
            <div className="p-5">
              <DevisStatusForm
                id={d.id}
                status={d.status}
                assignedToId={d.assignedToId}
                statuses={DEVIS_STATUS_KEYS.map((k) => ({ value: k, label: DEVIS_STATUS[k].label }))}
                users={users.map((u) => ({ value: u.id, label: u.id === me.id ? `${u.name} (moi)` : u.name }))}
              />
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
