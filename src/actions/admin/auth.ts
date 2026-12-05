"use server";

import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { AuthError, CredentialsSignin } from "next-auth";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { adminUrl, emailLayout, sendEmail } from "@/lib/email";
import { passwordSchema } from "@/lib/admin/password";
import { requireUser } from "@/lib/admin/session";

export type FormState = { ok?: boolean; error?: string; message?: string; fields?: Record<string, string> } | null;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Connexion */
export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  try {
    await signIn("credentials", {
      email,
      password: String(formData.get("password") ?? ""),
      redirectTo: "/",
    });
    return { ok: true };
  } catch (e) {
    if (e instanceof AuthError) {
      const code = e instanceof CredentialsSignin ? e.code : "";
      return {
        error:
          code === "locked"
            ? "Trop d'essais : ce compte est bloqué 15 minutes. Réessayez plus tard ou réinitialisez le mot de passe."
            : "Email ou mot de passe incorrect.",
        fields: { email },
      };
    }
    throw e; // redirection de succès (NEXT_REDIRECT)
  }
}

/** Déconnexion */
export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}

/** Demande de lien "mot de passe oublié" — réponse identique que le compte existe ou non */
export async function requestResetAction(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.email().safeParse(String(formData.get("email") ?? "").trim().toLowerCase());
  const done: FormState = {
    ok: true,
    message: "Si un compte correspond à cette adresse, un lien de réinitialisation vient d'être envoyé. Il est valable 1 heure.",
  };
  if (!parsed.success) return { error: "Adresse email invalide." };

  const user = await prisma.user.findUnique({ where: { email: parsed.data } });
  if (!user || !user.active) return done;

  // Un seul lien actif à la fois, et pas plus d'un toutes les 60 secondes
  const recent = await prisma.passwordResetToken.findFirst({
    where: { userId: user.id, createdAt: { gt: new Date(Date.now() - 60_000) } },
  });
  if (recent) return done;
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });

  const token = randomBytes(32).toString("hex");
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash: hash(token), expiresAt: new Date(Date.now() + 60 * 60_000) },
  });

  const url = adminUrl(`/reinitialiser?token=${token}`);
  const mail = await emailLayout(
    "Nouveau mot de passe",
    [],
    { label: "Choisir un nouveau mot de passe", url },
    `Bonjour ${user.name}, une réinitialisation du mot de passe du dashboard NJ Global Trade a été demandée. Le lien est valable 1 heure. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.`,
    { eyebrow: "Espace équipe · Sécurité" },
  );
  await sendEmail({ to: user.email, subject: "NJ Global Trade — réinitialisation du mot de passe", ...mail });
  return done;
}

/** Nouveau mot de passe à partir du lien reçu par email */
export async function resetPasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  if (password !== String(formData.get("confirm") ?? "")) return { error: "Les deux mots de passe ne correspondent pas." };
  const strong = passwordSchema.safeParse(password);
  if (!strong.success) return { error: strong.error.issues[0].message };

  const record = token ? await prisma.passwordResetToken.findUnique({ where: { tokenHash: hash(token) } }) : null;
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { error: "Ce lien n'est plus valable. Demandez-en un nouveau." };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { password: await bcrypt.hash(password, 12), failedLogins: 0, lockedUntil: null },
    }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId, usedAt: null } }),
  ]);
  return { ok: true, message: "Mot de passe modifié. Vous pouvez vous connecter." };
}

/** Changer son propre mot de passe (page Mon compte) */
export async function changePasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  const me = await requireUser();
  const current = String(formData.get("current") ?? "");
  const password = String(formData.get("password") ?? "");
  if (password !== String(formData.get("confirm") ?? "")) return { error: "Les deux mots de passe ne correspondent pas." };
  const strong = passwordSchema.safeParse(password);
  if (!strong.success) return { error: strong.error.issues[0].message };

  const user = await prisma.user.findUnique({ where: { id: me.id } });
  if (!user || !(await bcrypt.compare(current, user.password))) return { error: "Mot de passe actuel incorrect." };
  await prisma.user.update({ where: { id: me.id }, data: { password: await bcrypt.hash(password, 12) } });
  return { ok: true, message: "Mot de passe modifié." };
}
