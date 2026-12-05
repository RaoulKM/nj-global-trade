"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/admin/session";
import { htmlToText } from "@/lib/admin/rich-text";
import { isBlank, sanitizeEmailHtml } from "@/lib/email-html";
import { mailProvider, renderEmail, sendEmailDetailed, type EmailContent } from "@/lib/email";
import { prisma } from "@/lib/prisma";

/**
 * Emails écrits dans la fenêtre « Nouveau message » du dashboard :
 * contenu riche nettoyé, mis dans le gabarit de la marque (logo, polices, signature), puis envoyé.
 */
export type ComposeInput = {
  kind: "devis" | "message";
  id: string;
  to: string;
  cc?: string;
  subject: string;
  html: string;
};
export type ComposeResult = { ok: boolean; message: string };

const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
const parseList = (v?: string) =>
  (v ?? "")
    .split(/[,;\s]+/)
    .map((x) => x.trim())
    .filter(Boolean);

async function build(input: ComposeInput, senderName: string) {
  const bodyHtml = sanitizeEmailHtml(input.html);
  if (input.kind === "devis") {
    const d = await prisma.devisRequest.findUnique({ where: { id: input.id }, select: { reference: true, locale: true, email: true, name: true, status: true } });
    if (!d) return null;
    const en = d.locale === "en";
    const content: EmailContent = {
      eyebrow: en ? `Your request · ${d.reference}` : `Votre demande · ${d.reference}`,
      bodyHtml,
      signature: { name: senderName },
      preheader: htmlToText(bodyHtml).slice(0, 140),
      locale: d.locale,
    };
    return { content, devis: d, defaultTo: d.email };
  }
  const m = await prisma.contactMessage.findUnique({ where: { id: input.id }, select: { email: true, message: true, createdAt: true, name: true, locale: true } });
  if (!m) return null;
  const en = m.locale === "en";
  const content: EmailContent = {
    eyebrow: en ? "Reply to your message" : "Réponse à votre message",
    bodyHtml,
    signature: { name: senderName },
    quoted: {
      label: en
        ? `Your message of ${m.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`
        : `Votre message du ${m.createdAt.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`,
      text: m.message,
    },
    preheader: htmlToText(bodyHtml).slice(0, 140),
    locale: m.locale,
  };
  return { content, message: m, defaultTo: m.email };
}

/** Aperçu exact de l'email (affiché dans la fenêtre avant l'envoi) */
export async function previewEmailAction(input: ComposeInput): Promise<string> {
  const me = await requireUser();
  const b = await build(input, me.name);
  if (!b) return "<p style='font-family:sans-serif'>Demande introuvable.</p>";
  return (await renderEmail(b.content)).html;
}

export async function sendComposedEmailAction(input: ComposeInput): Promise<ComposeResult> {
  const me = await requireUser();
  const to = parseList(input.to);
  const cc = parseList(input.cc);
  const subject = input.subject.trim();

  if (to.length === 0) return { ok: false, message: "Indiquez au moins un destinataire." };
  const bad = [...to, ...cc].find((a) => !EMAIL.test(a));
  if (bad) return { ok: false, message: `Adresse invalide : ${bad}` };
  if (to.length + cc.length > 10) return { ok: false, message: "10 destinataires au maximum." };
  if (subject.length < 3) return { ok: false, message: "L'objet est trop court." };
  if (subject.length > 200) return { ok: false, message: "L'objet est trop long." };
  if (isBlank(input.html)) return { ok: false, message: "Le message est vide." };
  if (input.html.length > 200_000) return { ok: false, message: "Le message est trop long." };

  const b = await build(input, me.name);
  if (!b) return { ok: false, message: "Demande introuvable." };

  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" }, select: { email: true, notifyEmail: true } });
  const { html, text } = await renderEmail(b.content);
  const res = await sendEmailDetailed({
    to,
    ...(cc.length ? { cc } : {}),
    subject,
    html,
    text,
    replyTo: settings?.email || settings?.notifyEmail || undefined,
  });
  if (!res.ok && mailProvider() !== "none") return { ok: false, message: `L'email n'a pas pu partir : ${res.error ?? "erreur inconnue"}` };

  const plain = htmlToText(sanitizeEmailHtml(input.html));
  if (input.kind === "devis" && "devis" in b && b.devis) {
    await prisma.$transaction([
      prisma.devisActivity.create({
        data: {
          devisId: input.id,
          userId: me.id,
          type: "email",
          message: `Email envoyé à ${to.join(", ")}${cc.length ? ` (cc ${cc.join(", ")})` : ""} — « ${subject} »\n\n${plain}`.slice(0, 8000),
        },
      }),
      ...(b.devis.status === "NEW" ? [prisma.devisRequest.update({ where: { id: input.id }, data: { status: "IN_REVIEW" } })] : []),
    ]);
    revalidatePath(`/admin/devis/${input.id}`);
    revalidatePath("/admin/devis");
  } else {
    await prisma.contactMessage.update({ where: { id: input.id }, data: { status: "READ" } });
    revalidatePath(`/admin/messages/${input.id}`);
    revalidatePath("/admin/messages");
  }
  revalidatePath("/admin", "layout");

  return {
    ok: true,
    message: mailProvider() === "none" ? "Email enregistré (mode test : aucun service d'email configuré, rien n'est parti)." : `Email envoyé à ${to.join(", ")}.`,
  };
}
