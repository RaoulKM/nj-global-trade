import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

/**
 * Authentification du dashboard (Auth.js v5)
 * - email + mot de passe (hash bcrypt en base)
 * - session JWT de 8 h (cookie httpOnly, limité au sous-domaine admin)
 * - compte bloqué 15 min après 5 mots de passe erronés
 */
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

class InvalidCredentials extends CredentialsSignin {
  code = "invalid";
}
class LockedAccount extends CredentialsSignin {
  code = "locked";
}

const credentialsSchema = z.object({
  email: z.email().transform((v) => v.toLowerCase().trim()),
  password: z.string().min(1).max(200),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  // Les mauvais mots de passe sont normaux : on ne les journalise pas comme des erreurs
  logger: {
    error(error) {
      if (error.name === "CredentialsSignin" || (error as { type?: string }).type === "CredentialsSignin") return;
      console.error("[auth]", error);
    },
  },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/login", error: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) throw new InvalidCredentials();
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.active) {
          // même délai qu'une vraie vérification : ne révèle pas si le compte existe
          await bcrypt.compare(password, "$2b$12$/Yrt8sJxOizThKgWaXsSSeU.3CVP9hSGZn4.3zXFitrZGydot7UGm");
          throw new InvalidCredentials();
        }
        if (user.lockedUntil && user.lockedUntil > new Date()) throw new LockedAccount();

        const ok = await bcrypt.compare(password, user.password);
        if (!ok) {
          const fails = user.failedLogins + 1;
          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLogins: fails >= MAX_FAILS ? 0 : fails,
              lockedUntil: fails >= MAX_FAILS ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null,
            },
          });
          throw fails >= MAX_FAILS ? new LockedAccount() : new InvalidCredentials();
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { failedLogins: 0, lockedUntil: null, lastLogin: new Date() },
        });
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.uid = user.id as string;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.uid as string;
      session.user.role = token.role as "ADMIN" | "EDITOR";
      return session;
    },
  },
});
