"use server";

import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/admin/session";
import { adminUrl, emailLayout, sendEmail } from "@/lib/email";
import { bool, fieldErrors, str, type ActionState } from "@/lib/admin/form";

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

/** Crée un lien "choisir son mot de passe" et l'envoie par email. Renvoie le lien (affiché si les emails sont en mode test). */
async function sendAccessLink(user: { id: string; name: string; email: string }, kind: "invite" | "reset", from: string) {
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
  const token = randomBytes(32).toString("hex");
  const hours = kind === "invite" ? 48 : 1;
  await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: hash(token), expiresAt: new Date(Date.now() + hours * 3600_000) } });
  const url = adminUrl(`/reinitialiser?token=${token}`);
  const mail =
    kind === "invite"
      ? await emailLayout("Bienvenue dans l'équipe", [["Identifiant", user.email]], { label: "Choisir mon mot de passe", url }, `Bonjour ${user.name}, ${from} vous a créé un accès au dashboard de NJ Global Trade. Choisissez votre mot de passe pour commencer (lien valable 48 h).`, { eyebrow: "Espace équipe · Invitation" })
      : await emailLayout("Nouveau mot de passe", [], { label: "Choisir un nouveau mot de passe", url }, `Bonjour ${user.name}, ${from} a demandé la réinitialisation de votre mot de passe. Le lien est valable 1 heure.`, { eyebrow: "Espace équipe · Sécurité" });
  const sent = await sendEmail({ to: user.email, subject: kind === "invite" ? "Votre accès au dashboard NJ Global Trade" : "NJ Global Trade — nouveau mot de passe", ...mail });
  return { sent, url };
}

const userSchema = z.object({
  name: z.string().min(2, "Nom : obligatoire").max(80),
  email: z.email("Email invalide").transform((v) => v.toLowerCase()),
  role: z.enum(["ADMIN", "EDITOR"]),
});

export async function createUserAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser("ADMIN");
  const parsed = userSchema.safeParse({ name: str(fd, "name"), email: str(fd, "email"), role: str(fd, "role") });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  if (await prisma.user.findUnique({ where: { email: parsed.data.email } })) return { errors: { email: "Un compte existe déjà avec cet email" } };

  // Mot de passe aléatoire jamais communiqué : l'utilisateur choisit le sien via le lien
  const user = await prisma.user.create({ data: { ...parsed.data, password: await bcrypt.hash(randomBytes(24).toString("hex"), 12) } });
  const { sent, url } = await sendAccessLink(user, "invite", me.name);
  revalidatePath("/admin/utilisateurs");
  if (!sent) return { ok: true, message: `Compte créé. Emails en mode test : transmettez ce lien à ${user.name} (valable 48 h) : ${url}` };
  redirect(`/utilisateurs?invite=${encodeURIComponent(user.email)}`);
}

export async function updateUserAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser("ADMIN");
  const id = str(fd, "id");
  const parsed = userSchema.omit({ email: true }).safeParse({ name: str(fd, "name"), role: str(fd, "role") });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const active = bool(fd, "active");

  if (id === me.id && (parsed.data.role !== "ADMIN" || !active)) {
    return { error: "Vous ne pouvez pas retirer vos propres droits d'administrateur ni désactiver votre compte." };
  }
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return { error: "Utilisateur introuvable." };
  if (target.role === "ADMIN" && (parsed.data.role !== "ADMIN" || !active)) {
    const admins = await prisma.user.count({ where: { role: "ADMIN", active: true, NOT: { id } } });
    if (admins === 0) return { error: "Il doit rester au moins un administrateur actif." };
  }
  await prisma.user.update({ where: { id }, data: { ...parsed.data, active, ...(active ? {} : { lockedUntil: null }) } });
  revalidatePath("/admin/utilisateurs");
  return { ok: true, message: "Utilisateur mis à jour." };
}

export async function sendResetLinkAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser("ADMIN");
  const user = await prisma.user.findUnique({ where: { id: str(fd, "id") } });
  if (!user) return { error: "Utilisateur introuvable." };
  await prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
  const { sent, url } = await sendAccessLink(user, "reset", me.name);
  return { ok: true, message: sent ? `Lien envoyé à ${user.email}.` : `Emails en mode test : transmettez ce lien (valable 1 h) : ${url}` };
}

export async function deleteUserAction(fd: FormData) {
  const me = await requireUser("ADMIN");
  const id = str(fd, "id");
  if (id === me.id) redirect("/utilisateurs?erreur=soi");
  const target = await prisma.user.findUnique({ where: { id } });
  if (target?.role === "ADMIN" && (await prisma.user.count({ where: { role: "ADMIN", active: true, NOT: { id } } })) === 0) redirect("/utilisateurs?erreur=admin");
  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/utilisateurs");
  redirect("/utilisateurs?supprime=1");
}

/** Mon compte : nom et email */
export async function updateProfileAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const parsed = userSchema.omit({ role: true }).safeParse({ name: str(fd, "name"), email: str(fd, "email") });
  if (!parsed.success) return { errors: fieldErrors(parsed.error.issues) };
  const clash = await prisma.user.findFirst({ where: { email: parsed.data.email, NOT: { id: me.id } } });
  if (clash) return { errors: { email: "Cet email est déjà utilisé" } };
  await prisma.user.update({ where: { id: me.id }, data: parsed.data });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Profil mis à jour." };
}
