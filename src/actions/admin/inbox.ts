"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/admin/session";
import { sendEmail } from "@/lib/email";
import { str, type ActionState } from "@/lib/admin/form";

/* ---------------- Messages de contact ---------------- */

export async function setMessageStatusAction(fd: FormData) {
  await requireUser();
  const status = str(fd, "status");
  if (!["NEW", "READ", "ARCHIVED"].includes(status)) return;
  await prisma.contactMessage.update({ where: { id: str(fd, "id") }, data: { status: status as "NEW" | "READ" | "ARCHIVED" } });
  revalidatePath("/admin", "layout");
  if (fd.get("back")) redirect("/messages");
}

export async function replyMessageAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const id = str(fd, "id");
  const subject = str(fd, "subject");
  const body = str(fd, "body");
  if (subject.length < 3 || body.length < 5) return { error: "Objet ou message trop court." };
  const msg = await prisma.contactMessage.findUnique({ where: { id } });
  if (!msg) return { error: "Message introuvable." };
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" }, select: { email: true } });

  const quoted = `${body}\n\n— ${me.name}, NJ Global Trade\n\n> ${msg.message.split("\n").join("\n> ")}`;
  const html = `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1a1a1a">${quoted
    .replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)
    .replace(/\n/g, "<br>")}</body></html>`;
  const sent = await sendEmail({ to: msg.email, subject, html, text: quoted, replyTo: settings?.email ?? undefined });
  if (!sent && process.env.RESEND_API_KEY) return { error: "L'email n'a pas pu partir. Réessayez." };
  await prisma.contactMessage.update({ where: { id }, data: { status: "READ" } });
  revalidatePath("/admin", "layout");
  return { ok: true, message: process.env.RESEND_API_KEY ? `Réponse envoyée à ${msg.email}.` : "Réponse enregistrée (mode test : RESEND_API_KEY absent)." };
}

export async function deleteMessageAction(fd: FormData) {
  await requireUser();
  await prisma.contactMessage.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin", "layout");
  redirect("/messages?supprime=1");
}

/* ---------------- Newsletter ---------------- */

export async function toggleSubscriberAction(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const sub = await prisma.newsletterSubscriber.findUnique({ where: { id } });
  if (!sub) return;
  await prisma.newsletterSubscriber.update({ where: { id }, data: { active: !sub.active } });
  revalidatePath("/admin/newsletter");
}

export async function deleteSubscriberAction(fd: FormData) {
  await requireUser();
  await prisma.newsletterSubscriber.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin/newsletter");
}
