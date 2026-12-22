import { PageSkeleton } from "@/components/admin/Skeletons";

/** Affiché instantanément pendant le chargement de chaque page du dashboard (le menu reste en place) */
export default function Loading() {
  return <PageSkeleton />;
}
