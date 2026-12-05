import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type AdminUser = { id: string; name: string; email: string; role: "ADMIN" | "EDITOR" };

/**
 * Utilisateur connecté, relu en base à chaque requête :
 * un compte désactivé ou dont le rôle change est pris en compte immédiatement.
 */
export const getCurrentUser = cache(async (): Promise<AdminUser | null> => {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, active: true },
  });
  if (!user || !user.active) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
});

/** À appeler en haut de chaque page et action du dashboard */
export async function requireUser(role?: "ADMIN"): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (role === "ADMIN" && user.role !== "ADMIN") redirect("/?interdit=1");
  return user;
}
