import type { Metadata } from "next";
import { Suspense } from "react";
import { Overview } from "@/components/admin/Overview";
import { OverviewSkeleton } from "@/components/admin/Skeletons";
import AppLayout from "./(app)/layout";

export const metadata: Metadata = { title: "Tableau de bord" };
export const dynamic = "force-dynamic";

/**
 * Accueil du dashboard (admin.xxx.com/).
 * Placé ici plutôt que dans (app)/ : il reprend la même coque (menu latéral) en l'appelant directement.
 */
export default async function AdminHome({ searchParams }: { searchParams: Promise<{ interdit?: string }> }) {
  return (
    <AppLayout>
      <Suspense fallback={<OverviewSkeleton />}>
        <Overview searchParams={searchParams} />
      </Suspense>
    </AppLayout>
  );
}
