import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { DEVIS_STATUS } from "@/lib/admin/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** CSV lisible par Excel (séparateur ;, UTF-8 avec BOM) */
function csv(rows: (string | number | boolean | null | undefined | Date)[][]) {
  const cell = (v: unknown) => {
    const s = v instanceof Date ? v.toISOString().slice(0, 16).replace("T", " ") : v == null ? "" : String(v);
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { active: true } });
  if (!user?.active) return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const { type } = await params;
  const q = req.nextUrl.searchParams.get("q")?.trim();
  const day = new Date().toISOString().slice(0, 10);
  let body: string;

  if (type === "devis") {
    const items = await prisma.devisRequest.findMany({
      where: q ? { OR: ["reference", "name", "company", "product", "country"].map((f) => ({ [f]: { contains: q, mode: "insensitive" as const } })) } : {},
      orderBy: { createdAt: "desc" },
      include: { service: { select: { titleFr: true } }, assignedTo: { select: { name: true } } },
    });
    body = csv([
      ["Référence", "Date", "Statut", "Nom", "Entreprise", "Email", "WhatsApp", "Pays", "Pôle", "Besoin", "Quantité", "Budget", "Destination", "Détails", "Qualifiée", "Responsable", "Langue"],
      ...items.map((d) => [d.reference, d.createdAt, DEVIS_STATUS[d.status].label, d.name, d.company, d.email, d.whatsapp, d.country, d.service?.titleFr, d.product, d.quantity, d.budget, d.destination, d.details, d.qualified ? "Oui" : "Non", d.assignedTo?.name, d.locale]),
    ]);
  } else if (type === "messages") {
    const items = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
    body = csv([["Date", "Statut", "Nom", "Email", "Téléphone", "Pays", "Message", "Langue"], ...items.map((m) => [m.createdAt, m.status, m.name, m.email, m.phone, m.country, m.message, m.locale])]);
  } else if (type === "newsletter") {
    const items = await prisma.newsletterSubscriber.findMany({ where: { active: true }, orderBy: { createdAt: "desc" } });
    body = csv([["Email", "Langue", "Inscrit le"], ...items.map((s) => [s.email, s.locale, s.createdAt])]);
  } else {
    return NextResponse.json({ error: "Export inconnu" }, { status: 404 });
  }

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nj-${type}-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
