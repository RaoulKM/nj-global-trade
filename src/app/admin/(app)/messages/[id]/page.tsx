import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Archive, Inbox, Mail, MailOpen, MessageCircle, Phone, Trash2 } from "lucide-react";
import { deleteMessageAction, setMessageStatusAction } from "@/actions/admin/inbox";
import { ConfirmAction } from "@/components/admin/Confirm";
import { MessageReply } from "@/components/admin/MessageReply";
import { Avatar, Badge, Card, CardHeader, PageHeader, buttonCls, dateFr } from "@/components/admin/ui";
import { MESSAGE_STATUS } from "@/lib/admin/labels";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Message" };

export default async function MessageDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  let m = await prisma.contactMessage.findUnique({ where: { id } });
  if (!m) notFound();
  // Ouvrir un message le marque comme lu
  if (m.status === "NEW") m = await prisma.contactMessage.update({ where: { id }, data: { status: "READ" } });

  const en = m.locale === "en";
  const phoneDigits = m.phone?.replace(/\D/g, "");

  return (
    <>
      <PageHeader
        back={{ href: "/messages", label: "Tous les messages" }}
        title={m.name}
        avatar={<Avatar name={m.name} size="xl" className="hidden sm:inline-flex" />}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone={MESSAGE_STATUS[m.status].tone}>{MESSAGE_STATUS[m.status].label}</Badge>
            <span className="text-sm text-ink/65">reçu le {dateFr(m.createdAt)}</span>
          </span>
        }
        actions={
          <>
            <form action={setMessageStatusAction}>
              <input type="hidden" name="id" value={m.id} />
              {m.status === "ARCHIVED" ? (
                <button name="status" value="READ" className={buttonCls("secondary")}><Inbox className="size-4" aria-hidden /> Désarchiver</button>
              ) : (
                <>
                  <input type="hidden" name="back" value="1" />
                  <button name="status" value="ARCHIVED" className={buttonCls("secondary")}><Archive className="size-4" aria-hidden /> Archiver</button>
                </>
              )}
            </form>
            <form action={setMessageStatusAction}>
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="back" value="1" />
              <button name="status" value="NEW" className={buttonCls("ghost")}><MailOpen className="size-4" aria-hidden /> Marquer non lu</button>
            </form>
            <ConfirmAction
              action={deleteMessageAction}
              hidden={{ id: m.id }}
              variant="ghost"
              icon={<Trash2 className="size-4" aria-hidden />}
              label="Supprimer"
              title="Supprimer ce message ?"
              text="Le message sera définitivement supprimé."
            />
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Message" />
            <p className="whitespace-pre-wrap p-5 text-[15px] leading-relaxed text-ink">{m.message}</p>
          </Card>
          <Card>
            <CardHeader title="Répondre" description={`L'email part vers ${m.email}.`} />
            <div className="p-5">
              <MessageReply id={m.id} to={m.email} clientName={m.name.split(" ")[0]} subject={en ? "Re: your message to NJ Global Trade" : "Re : votre message à NJ Global Trade"} greeting={en ? `Hello ${m.name.split(" ")[0]},` : `Bonjour ${m.name.split(" ")[0]},`} />
            </div>
          </Card>
        </div>
        <aside>
          <Card>
            <CardHeader title="Contact" />
            <div className="space-y-3 p-5 text-[15px]">
              <a href={`mailto:${m.email}`} className="flex items-center gap-3 break-all rounded-xl bg-ink/5 px-3 py-2.5 font-bold hover:bg-ink/10">
                <Mail className="size-5 shrink-0" aria-hidden /> {m.email}
              </a>
              {m.phone && (
                <>
                  <a href={`tel:${m.phone}`} className="flex items-center gap-3 rounded-xl bg-ink/5 px-3 py-2.5 font-bold hover:bg-ink/10">
                    <Phone className="size-5" aria-hidden /> {m.phone}
                  </a>
                  {phoneDigits && (
                    <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-[#0e7a5f]/10 px-3 py-2.5 font-bold text-[#0b664f] hover:bg-[#0e7a5f]/15">
                      <MessageCircle className="size-5" aria-hidden /> WhatsApp
                    </a>
                  )}
                </>
              )}
              <dl className="grid grid-cols-2 gap-3 pt-2 text-sm">
                <div><dt className="text-ink/65">Pays</dt><dd className="font-semibold">{m.country ?? "—"}</dd></div>
                <div><dt className="text-ink/65">Langue</dt><dd className="font-semibold">{en ? "Anglais" : "Français"}</dd></div>
              </dl>
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
