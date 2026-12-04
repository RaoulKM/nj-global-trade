import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

/**
 * Routage par domaine
 * --------------------------------------------------------------
 *  njglobaltrade.com/...        → site public FR/EN (next-intl)
 *  admin.njglobaltrade.com/...  → dashboard (dossier src/app/admin)
 *
 *  ex: admin.njglobaltrade.com/devis  ==(rewrite)==>  /admin/devis
 *
 *  Sur le domaine public, /admin n'existe pas (404).
 *  Le domaine admin se règle dans le .env : ADMIN_URL
 */
const intl = createMiddleware(routing);

// Domaine du dashboard : défini UNIQUEMENT dans le .env (ADMIN_URL)
// ex: ADMIN_URL="http://admin.localhost:3000"  /  "https://admin.njglobaltrade.com"
const ADMIN_HOST = adminHostFromEnv();

function adminHostFromEnv(): string | null {
  const raw = process.env.ADMIN_URL?.trim();
  if (!raw) {
    console.error("[middleware] ADMIN_URL manquant dans le .env — dashboard désactivé");
    return null;
  }
  try {
    return new URL(raw.includes("://") ? raw : `http://${raw}`).hostname.toLowerCase();
  } catch {
    console.error(`[middleware] ADMIN_URL invalide : "${raw}" — dashboard désactivé`);
    return null;
  }
}

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export default function middleware(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { pathname } = req.nextUrl;

  // ---------- Sous-domaine admin ----------
  if (ADMIN_HOST && host === ADMIN_HOST) {
    // Routes API (auth, upload...) : servies telles quelles
    if (pathname.startsWith("/api")) return NextResponse.next();

    // URL avec /admin tapée à la main → on redirige vers l'URL propre
    // (admin.xxx.com/admin/devis → admin.xxx.com/devis)
    if (isAdminPath(pathname)) {
      const clean = req.nextUrl.clone();
      clean.pathname = pathname.replace(/^\/admin/, "") || "/";
      return NextResponse.redirect(clean, 308);
    }

    const url = req.nextUrl.clone();
    url.pathname = `/admin${pathname === "/" ? "" : pathname}`;
    const res = NextResponse.rewrite(url);
    // Le dashboard ne doit jamais être indexé
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  // ---------- Domaine public ----------
  // Le dashboard n'est pas accessible depuis le domaine principal
  if (isAdminPath(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${routing.defaultLocale}/__not-found`;
    return NextResponse.rewrite(url, { status: 404 });
  }

  // Routes API publiques (formulaires...) : pas d'i18n
  if (pathname.startsWith("/api")) return NextResponse.next();

  return intl(req);
}

export const config = {
  // Tout sauf fichiers Next et fichiers statiques (avec extension)
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
};
