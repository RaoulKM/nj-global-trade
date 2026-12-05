import { AdminShell } from "@/components/admin/AdminShell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/admin/session";

// Données toujours fraîches : le dashboard n'est jamais mis en cache
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [devis, messages] = await Promise.all([
    prisma.devisRequest.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
  ]);
  return (
    <AdminShell user={user} counts={{ devis, messages }} siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? "/"}>
      {children}
    </AdminShell>
  );
}
