import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { RealisationForm } from "@/components/admin/RealisationForm";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Réalisation" };

export default async function EditRealisation({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> }) {
  await requireUser();
  const { id } = await params;
  const { cree } = await searchParams;
  const isNew = id === "nouveau";
  const [item, services] = await Promise.all([
    isNew ? null : prisma.realisation.findUnique({ where: { id }, include: { images: true } }),
    prisma.service.findMany({ orderBy: { order: "asc" }, select: { id: true, titleFr: true } }),
  ]);
  if (!isNew && !item) notFound();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  return (
    <>
      <PageHeader
        back={{ href: "/realisations", label: "Réalisations" }}
        title={item ? item.titleFr : "Nouvelle réalisation"}
        description={item ? <a href={`${site}/realisations/${item.slug}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 hover:underline">Voir sur le site <ArrowUpRight className="inline size-4" aria-hidden /></a> : "Remplissez les deux langues : le site est bilingue."}
      />
      {cree && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Réalisation créée et publiée sur le site.</p>}
      <RealisationForm item={item ?? undefined} services={services} />
    </>
  );
}
