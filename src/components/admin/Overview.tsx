import Link from "next/link";
import { ArrowRight, Inbox, Mail, MessageCircle } from "lucide-react";
import { Kpi } from "@/components/admin/Kpi";
import { Badge, ButtonLink, Card, CardHeader, EmptyState, relativeFr } from "@/components/admin/ui";
import { DEVIS_STATUS, DEVIS_STATUS_KEYS } from "@/lib/admin/labels";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

const DAY = 86_400_000;

/** Page d'accueil du dashboard (vue d'ensemble) */
export async function Overview({ searchParams }: { searchParams: Promise<{ interdit?: string }> }) {
  const user = await requireUser();
  const { interdit } = await searchParams;
  const now = Date.now();
  const d30 = new Date(now - 30 * DAY);
  const d60 = new Date(now - 60 * DAY);
  const w12 = new Date(now - 84 * DAY);
  const inPeriod = { gte: d30 };
  const inPrev = { gte: d60, lt: d30 };

  const [
    devisNow, devisPrev, qualifiedNow, wonNow, wonPrev, msgNow, msgPrev, waNow, waPrev,
    subs, subsNew, pipeline, todoDevis, todoMsgs, weekly,
  ] = await Promise.all([
    prisma.devisRequest.count({ where: { createdAt: inPeriod } }),
    prisma.devisRequest.count({ where: { createdAt: inPrev } }),
    prisma.devisRequest.count({ where: { createdAt: inPeriod, qualified: true } }),
    prisma.devisRequest.count({ where: { status: "WON", updatedAt: inPeriod } }),
    prisma.devisRequest.count({ where: { status: "WON", updatedAt: inPrev } }),
    prisma.contactMessage.count({ where: { createdAt: inPeriod } }),
    prisma.contactMessage.count({ where: { createdAt: inPrev } }),
    prisma.analyticsEvent.count({ where: { type: "whatsapp_click", createdAt: inPeriod } }),
    prisma.analyticsEvent.count({ where: { type: "whatsapp_click", createdAt: inPrev } }),
    prisma.newsletterSubscriber.count({ where: { active: true } }),
    prisma.newsletterSubscriber.count({ where: { active: true, createdAt: inPeriod } }),
    prisma.devisRequest.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.devisRequest.findMany({
      where: { status: "NEW" },
      orderBy: { createdAt: "asc" },
      take: 6,
      select: { id: true, reference: true, name: true, country: true, product: true, createdAt: true, qualified: true },
    }),
    prisma.contactMessage.findMany({
      where: { status: "NEW" },
      orderBy: { createdAt: "asc" },
      take: 4,
      select: { id: true, name: true, message: true, createdAt: true },
    }),
    prisma.devisRequest.findMany({ where: { createdAt: { gte: w12 } }, select: { createdAt: true } }),
  ]);

  const qualifiedRate = devisNow ? Math.round((qualifiedNow / devisNow) * 100) : 0;
  const byStatus = Object.fromEntries(pipeline.map((p) => [p.status, p._count._all])) as Record<string, number>;
  const totalPipeline = DEVIS_STATUS_KEYS.reduce((s, k) => s + (byStatus[k] ?? 0), 0);

  // Demandes par semaine (12 dernières semaines)
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const start = now - (12 - i) * 7 * DAY;
    const count = weekly.filter((w) => w.createdAt.getTime() >= start && w.createdAt.getTime() < start + 7 * DAY).length;
    return { start: new Date(start), count };
  });
  const maxWeek = Math.max(1, ...weeks.map((w) => w.count));
  const hour = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", timeZone: "Africa/Douala" }).format(new Date()));

  return (
    <>
      {interdit && (
        <p role="alert" className="mb-6 rounded-xl bg-cinnabar-50 px-4 py-3 text-sm font-semibold text-cinnabar-700">
          Cette section est réservée aux administrateurs.
        </p>
      )}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-ink/65">{hour < 18 ? "Bonjour" : "Bonsoir"} {user.name.split(" ")[0]} 👋</p>
          <h1 className="display mt-1 text-5xl leading-none sm:text-6xl">Tableau de bord</h1>
          <p className="mt-2 text-[15px] text-ink/65">Activité des 30 derniers jours, comparée aux 30 jours précédents.</p>
        </div>
        <ButtonLink href="/devis?statut=NEW">
          <Inbox className="size-4" aria-hidden /> Traiter les nouvelles demandes
        </ButtonLink>
      </div>

      {/* Chiffres clés */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <Kpi label="Demandes de devis" value={devisNow} prev={devisPrev} hint="vs 30 j préc." href="/devis" />
        <Kpi label="Demandes qualifiées" value={qualifiedRate} unit="%" hint={`${qualifiedNow} sur ${devisNow}`} />
        <Kpi label="Devis gagnés" value={wonNow} prev={wonPrev} hint="vs 30 j préc." href="/devis?statut=WON" />
        <Kpi label="Messages reçus" value={msgNow} prev={msgPrev} hint="vs 30 j préc." href="/messages" />
        <Kpi label="Clics WhatsApp" value={waNow} prev={waPrev} hint="visiteurs ayant accepté la mesure" />
        <Kpi label="Abonnés newsletter" value={subs} hint={`+${subsNew} ce mois`} href="/newsletter" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        {/* À traiter */}
        <Card>
          <CardHeader
            title="À traiter en priorité"
            description="Demandes jamais ouvertes, les plus anciennes d'abord."
            action={<Link href="/devis?statut=NEW" className="text-sm font-bold text-brand-700 hover:underline">Tout voir</Link>}
          />
          {todoDevis.length === 0 && todoMsgs.length === 0 ? (
            <EmptyState title="Tout est traité 🎉" text="Aucune demande ni message en attente." />
          ) : (
            <ul className="divide-y divide-ink/10">
              {todoDevis.map((d) => {
                const late = now - d.createdAt.getTime() > 2 * DAY;
                return (
                  <li key={d.id}>
                    <Link href={`/devis/${d.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-brand-50">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-800">
                        <Inbox className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-ink">{d.name}</span>
                          <span className="text-sm text-ink/65">{d.country}</span>
                          {!d.qualified && <Badge>À compléter</Badge>}
                        </span>
                        <span className="block truncate text-sm text-ink/65">{d.product}</span>
                      </span>
                      <span className={cn("shrink-0 text-right text-xs font-semibold", late ? "text-cinnabar-700" : "text-ink/65")}>
                        {relativeFr(d.createdAt)}
                        {late && <span className="block">en retard</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
              {todoMsgs.map((m) => (
                <li key={m.id}>
                  <Link href={`/messages/${m.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-brand-50">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                      <Mail className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-bold text-ink">{m.name}</span>
                      <span className="block truncate text-sm text-ink/65">{m.message}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-ink/65">{relativeFr(m.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          {/* Pipeline */}
          <Card>
            <CardHeader title="Suivi des devis" description={`${totalPipeline} demande(s) au total`} />
            <div className="p-5">
              {totalPipeline > 0 && (
                <div className="mb-4 flex h-3 overflow-hidden rounded-full bg-ink/5" aria-hidden>
                  {DEVIS_STATUS_KEYS.map((k) => {
                    const n = byStatus[k] ?? 0;
                    if (!n) return null;
                    const color = { NEW: "bg-cinnabar-500", IN_REVIEW: "bg-brand-500", QUOTE_SENT: "bg-sky-500", WON: "bg-emerald-500", LOST: "bg-ink/25" }[k];
                    return <span key={k} className={color} style={{ width: `${(n / totalPipeline) * 100}%` }} />;
                  })}
                </div>
              )}
              <ul className="space-y-1">
                {DEVIS_STATUS_KEYS.map((k) => (
                  <li key={k}>
                    <Link href={`/devis?statut=${k}`} className="flex min-h-10 items-center justify-between rounded-lg px-2 hover:bg-ink/[0.04]">
                      <Badge tone={DEVIS_STATUS[k].tone}>{DEVIS_STATUS[k].label}</Badge>
                      <span className="font-bold tabular-nums text-ink">{byStatus[k] ?? 0}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          {/* Tendance */}
          <Card>
            <CardHeader title="Demandes par semaine" description="12 dernières semaines" />
            <div className="p-5">
              <div className="flex h-32 items-end gap-1.5" role="img" aria-label={`Demandes par semaine : ${weeks.map((w) => w.count).join(", ")}`}>
                {weeks.map((w, i) => (
                  <div key={i} className="group relative flex h-full flex-1 flex-col items-center justify-end">
                    <span className="mb-1 text-[10px] font-bold text-ink/65 opacity-0 transition group-hover:opacity-100">{w.count}</span>
                    <span
                      className={cn("w-full rounded-t-md", i === weeks.length - 1 ? "bg-brand-500" : "bg-ink/15")}
                      style={{ height: `${Math.max(4, (w.count / maxWeek) * 100)}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-ink/65">
                <span>il y a 12 sem.</span>
                <span>cette semaine</span>
              </div>
            </div>
          </Card>

          <Card className="flex items-center gap-4 p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#0e7a5f] text-white">
              <MessageCircle className="size-5" aria-hidden />
            </span>
            <p className="flex-1 text-sm text-ink/70">
              Répondez aux clients directement depuis chaque demande : email ou WhatsApp, avec des modèles prêts.
            </p>
            <Link href="/devis" className="text-brand-700" aria-label="Voir les devis">
              <ArrowRight className="size-5" />
            </Link>
          </Card>
        </div>
      </div>
    </>
  );
}
