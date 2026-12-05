"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/admin/session";
import { DEVIS_STATUS, type DevisStatusKey } from "@/lib/admin/labels";
import { emailLayout, sendEmail } from "@/lib/email";
import { str, type ActionState } from "@/lib/admin/form";

const touch = (id: string) => {
  revalidatePath(`/admin/devis/${id}`);
  revalidatePath("/admin/devis");
  revalidatePath("/admin", "layout");
};

/** Statut + responsable */
export async function updateDevisAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const id = str(fd, "id");
  const status = str(fd, "status") as DevisStatusKey;
  const assignedToId = str(fd, "assignedToId") || null;
  if (!(status in DEVIS_STATUS)) return { error: "Statut inconnu." };

  const before = await prisma.devisRequest.findUnique({ where: { id }, include: { assignedTo: { select: { name: true } } } });
  if (!before) return { error: "Demande introuvable." };
  const assignee = assignedToId ? await prisma.user.findUnique({ where: { id: assignedToId }, select: { name: true } }) : null;

  const logs: { type: string; message: string }[] = [];
  if (before.status !== status) logs.push({ type: "status", message: `Statut : ${DEVIS_STATUS[before.status].label} → ${DEVIS_STATUS[status].label}` });
  if ((before.assignedToId ?? null) !== assignedToId)
    logs.push({ type: "assign", message: assignee ? `Confiée à ${assignee.name}` : "Plus de responsable" });
  if (!logs.length) return { ok: true, message: "Aucun changement." };

  await prisma.$transaction([
    prisma.devisRequest.update({ where: { id }, data: { status, assignedToId } }),
    ...logs.map((l) => prisma.devisActivity.create({ data: { devisId: id, userId: me.id, ...l } })),
  ]);
  touch(id);
  return { ok: true, message: "Demande mise à jour." };
}

/** Note interne (visible uniquement dans le dashboard) */
export async function addDevisNoteAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const id = str(fd, "id");
  const note = str(fd, "note");
  if (note.length < 2) return { error: "La note est vide." };
  await prisma.devisActivity.create({ data: { devisId: id, userId: me.id, type: "note", message: note.slice(0, 4000) } });
  touch(id);
  return { ok: true, message: "Note ajoutée." };
}

/** Réponse au client par email (depuis le dashboard), tracée dans l'historique */
export async function sendDevisEmailAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const id = str(fd, "id");
  const subject = str(fd, "subject");
  const body = str(fd, "body");
  if (subject.length < 3 || body.length < 10) return { error: "Objet ou message trop court." };

  const devis = await prisma.devisRequest.findUnique({ where: { id } });
  if (!devis?.email) return { error: "Ce client n'a pas donné d'email : répondez-lui par WhatsApp." };
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" }, select: { email: true, notifyEmail: true } });

  const html = `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1a1a1a">${body
    .replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)
    .replace(/\n/g, "<br>")}<hr style="border:0;border-top:1px solid #eee;margin:24px 0"><p style="color:#888;font-size:12px">NJ Global Trade — Réf. ${devis.reference}</p></body></html>`;
  const sent = await sendEmail({ to: devis.email, subject, html, text: body, replyTo: settings?.email ?? settings?.notifyEmail ?? undefined });
  if (!sent && process.env.RESEND_API_KEY) return { error: "L'email n'a pas pu partir. Réessayez ou répondez par WhatsApp." };

  await prisma.$transaction([
    prisma.devisActivity.create({
      data: { devisId: id, userId: me.id, type: "email", message: `Email envoyé — « ${subject} »\n\n${body}`.slice(0, 8000) },
    }),
    ...(devis.status === "NEW" ? [prisma.devisRequest.update({ where: { id }, data: { status: "IN_REVIEW" } })] : []),
  ]);
  touch(id);
  return {
    ok: true,
    message: process.env.RESEND_API_KEY ? `Email envoyé à ${devis.email}.` : "Email enregistré (mode test : RESEND_API_KEY absent, rien n'est réellement envoyé).",
  };
}

/** Trace l'ouverture d'une conversation WhatsApp depuis le dashboard */
export async function logWhatsappAction(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  const label = str(fd, "label") || "Message";
  const devis = await prisma.devisRequest.findUnique({ where: { id }, select: { status: true } });
  if (!devis) return;
  await prisma.$transaction([
    prisma.devisActivity.create({ data: { devisId: id, userId: me.id, type: "whatsapp", message: `WhatsApp ouvert — ${label}` } }),
    ...(devis.status === "NEW" ? [prisma.devisRequest.update({ where: { id }, data: { status: "IN_REVIEW" } })] : []),
  ]);
  touch(id);
}

/** Suppression définitive (administrateurs) */
export async function deleteDevisAction(fd: FormData) {
  await requireUser("ADMIN");
  await prisma.devisRequest.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin", "layout");
  redirect("/devis?supprime=1");
}
