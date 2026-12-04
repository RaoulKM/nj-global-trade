/**
 * PAGE TEMPORAIRE (étape 1) — vérifie que tout est branché :
 * Tailwind + tokens, Poppins, FR/EN, Prisma + Neon.
 * Elle sera remplacée par la vraie page d'accueil à l'étape 2.
 */
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { tr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Hero");
  const tn = await getTranslations("Nav");

  let services: Awaited<ReturnType<typeof prisma.service.findMany>> = [];
  let dbError: string | null = null;
  try {
    services = await prisma.service.findMany({ orderBy: { order: "asc" } });
  } catch (e) {
    dbError = e instanceof Error ? e.message.split("\n")[0] : "Erreur base de données";
  }

  return (
    <main className="min-h-screen bg-cream">
      <section className="bg-ink py-20 text-white">
        <div className="container-site">
          <p className="mb-4 inline-block rounded-full bg-brand-500 px-4 py-1 text-xs font-semibold text-ink">
            Étape 1 — setup OK
          </p>
          <h1 className="animate-fade-up text-4xl font-extrabold uppercase text-white sm:text-6xl">
            {t("title")}
          </h1>
          <p className="mt-5 max-w-xl text-white/80">{t("subtitle")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="btn-primary">{tn("quote")}</span>
            <Link href="/" locale={locale === "fr" ? "en" : "fr"} className="btn-outline text-white">
              {locale === "fr" ? "English" : "Français"}
            </Link>
          </div>
        </div>
      </section>

      <section className="container-site py-14">
        <h2 className="section-title">Services (lus depuis la base)</h2>
        {dbError ? (
          <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            ⚠ Base non connectée : {dbError}
          </p>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <li key={s.id} className="rounded-card bg-white p-6 shadow-card">
                <span className="text-xs font-semibold text-brand-600">{s.status}</span>
                <h3 className="mt-1 text-lg">{tr(s, "title", locale)}</h3>
                <p className="mt-2 text-sm">{tr(s, "short", locale)}</p>
              </li>
            ))}
          </ul>
        )}

        <h2 className="section-title mt-14">Palette</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {[
            "bg-brand-50",
            "bg-brand-100",
            "bg-brand-400",
            "bg-brand-500",
            "bg-brand-600",
            "bg-brand-800",
            "bg-ink-soft",
            "bg-ink",
          ].map((c) => (
            <div key={c} className={`h-16 w-24 rounded-lg border border-line ${c}`} title={c} />
          ))}
        </div>
      </section>
    </main>
  );
}
