import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Service" };

export default async function EditService({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> }) {
  const me = await requireUser();
  const { id } = await params;
  const { cree } = await searchParams;
  const item = id === "nouveau" ? null : await prisma.service.findUnique({ where: { id } });
  if (id !== "nouveau" && !item) notFound();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  return (
    <>
      <PageHeader
        back={{ href: "/services", label: "Services" }}
        title={item ? item.titleFr : "Nouveau service"}
        description={item?.hasPage ? <a href={`${site}/services/${item.slug}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 hover:underline">Voir sur le site <ArrowUpRight className="inline size-4" aria-hidden /></a> : undefined}
      />
      {cree && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Service créé.</p>}
      <ServiceForm item={item ?? undefined} canDelete={me.role === "ADMIN"} />
    </>
  );
}
