import { NextResponse, type NextRequest } from "next/server";
import { submitContact, submitDevis, subscribeNewsletter, trackEvent } from "@/lib/public-forms";

/**
 * POST /api/forms/devis | contact | newsletter | track
 * Corps JSON : { input, locale }  →  réponse : ActionResult
 * URL stable d'un déploiement à l'autre (contrairement aux IDs de Server Actions).
 */
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;

  // Même origine uniquement (pas d'envoi depuis un autre site)
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    return NextResponse.json({ ok: false, error: "server" }, { status: 403 });
  }

  let body: { input?: unknown; locale?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });
  }
  const input = (body?.input ?? {}) as never;
  const locale = typeof body?.locale === "string" ? body.locale : undefined;

  switch (kind) {
    case "devis":
      return NextResponse.json(await submitDevis(input, locale));
    case "contact":
      return NextResponse.json(await submitContact(input, locale));
    case "newsletter":
      return NextResponse.json(await subscribeNewsletter(input, locale));
    case "track": {
      const b = (body?.input ?? {}) as { path?: string };
      await trackEvent("whatsapp_click", typeof b.path === "string" ? b.path : undefined, locale);
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ ok: false, error: "validation" }, { status: 404 });
  }
}
