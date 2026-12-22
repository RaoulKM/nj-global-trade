import Link from "next/link";
import { ArrowRight, Hand, Inbox, Mail, MessageCircle, PartyPopper, Sparkles, Trophy } from "lucide-react";
import { Kpi } from "@/components/admin/Kpi";
import { Funnel } from "@/components/admin/Funnel";
import { TrendLine } from "@/components/admin/TrendLine";
import { Avatar, ButtonLink, Card, CardHeader, countryLabel, firstName, relativeFr, waitingFr } from "@/components/admin/ui";
import { DEVIS_STATUS_KEYS } from "@/lib/admin/labels";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

const DAY = 86_400_000;
const TZ = "Africa/Douala";

type Waiting = { kind: "devis" | "message"; id: string; name: string; country: string | null; text: string; at: Date; qualified?: boolean };
type Feed = { id: string; who: string; sentence: React.ReactNode; detail?: string; at: Date; href: string; tone: "client" | "team" };

/** Accueil du dashboard : les personnes d'abord, les chiffres ensuite */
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
    subs, subsNew, pipeline, waitDevis, waitMsgs, waitDevisCount, waitMsgCount, weekly,
    lastActivities, lastDevis, lastMsgs, countries,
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
      select: { id: true, name: true, country: true, product: true, createdAt: true, qualified: true },
    }),
    prisma.contactMessage.findMany({
      where: { status: "NEW" },
      orderBy: { createdAt: "asc" },
      take: 4,
      select: { id: true, name: true, country: true, message: true, createdAt: true },
    }),
    prisma.devisRequest.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.devisRequest.findMany({ where: { createdAt: { gte: w12 } }, select: { createdAt: true } }),
    prisma.devisActivity.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: { select: { name: true } }, devis: { select: { id: true, name: true } } },
    }),
    prisma.devisRequest.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, name: true, country: true, product: true, createdAt: true } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 4, select: { id: true, name: true, country: true, createdAt: true } }),
    prisma.devisRequest.groupBy({ by: ["country"], where: { createdAt: { gte: w12 } }, _count: { _all: true } }),
  ]);

  // ---- Qui attend une réponse (le plus ancien d'abord) ----
  const waiting: Waiting[] = [
    ...waitDevis.map((d) => ({ kind: "devis" as const, id: d.id, name: d.name, country: d.country, text: d.product, at: d.createdAt, qualified: d.qualified })),
    ...waitMsgs.map((m) => ({ kind: "message" as const, id: m.id, name: m.name, country: m.country, text: m.message, at: m.createdAt })),
  ].sort((a, b) => a.at.getTime() - b.at.getTime());
  const waitingTotal = waitDevisCount + waitMsgCount;
  const lateCount = waiting.filter((w) => now - w.at.getTime() > 2 * DAY).length;
  const oldest = waiting[0];

  // ---- Ce qui s'est passé (équipe + clients) ----
  const verb: Record<string, string> = {
    email: "a répondu par email à",
    whatsapp: "a écrit sur WhatsApp à",
    note: "a laissé une note sur la demande de",
    status: "a fait avancer la demande de",
    assign: "s'occupe de la demande de",
  };
  const feed: Feed[] = [
    ...lastActivities.map((a) => ({
      id: `a${a.id}`,
      who: a.user?.name ?? "L'équipe",
      sentence: (
        <>
          <b className="font-bold text-ink">{a.user ? (a.user.name === user.name ? "Vous" : firstName(a.user.name)) : "L'équipe"}</b>{" "}
          {a.user?.name === user.name ? (verb[a.type] ?? "a mis à jour la demande de").replace(/^a /, "avez ").replace(/^s'occupe/, "vous occupez") : (verb[a.type] ?? "a mis à jour la demande de")}{" "}
          <b className="font-bold text-ink">{a.devis.name}</b>
        </>
      ),
      detail: a.type === "status" || a.type === "assign" ? a.message : undefined,
      at: a.createdAt,
      href: `/devis/${a.devis.id}`,
      tone: "team" as const,
    })),
    ...lastDevis.map((d) => ({
      id: `d${d.id}`,
      who: d.name,
      sentence: (
        <>
          <b className="font-bold text-ink">{d.name}</b>
          {d.country ? ` (${countryLabel(d.country)})` : ""} a demandé un devis
        </>
      ),
      detail: d.product,
      at: d.createdAt,
      href: `/devis/${d.id}`,
      tone: "client" as const,
    })),
    ...lastMsgs.map((m) => ({
      id: `m${m.id}`,
      who: m.name,
      sentence: (
        <>
          <b className="font-bold text-ink">{m.name}</b> vous a écrit un message
        </>
      ),
      at: m.createdAt,
      href: `/messages/${m.id}`,
      tone: "client" as const,
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 7);

  // ---- Chiffres ----
  const qualifiedRate = devisNow ? Math.round((qualifiedNow / devisNow) * 100) : 0;
  const byStatus = Object.fromEntries(pipeline.map((p) => [p.status, p._count._all])) as Record<string, number>;
  const totalPipeline = DEVIS_STATUS_KEYS.reduce((s, k) => s + (byStatus[k] ?? 0), 0);
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const start = now - (12 - i) * 7 * DAY;
    const count = weekly.filter((w) => w.createdAt.getTime() >= start && w.createdAt.getTime() < start + 7 * DAY).length;
    return { start: new Date(start), count };
  });
  const thisWeek = weeks[11].count;
  const topCountries = countries
    .map((c) => ({ name: countryLabel(c.country) || "Non précisé", n: c._count._all }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 5);
  const countryTotal = Math.max(1, countries.reduce((t, c) => t + c._count._all, 0));

  // ---- Salutation ----
  const hour = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: TZ }).format(new Date()));
  const hello = hour < 5 ? "Bonne nuit" : hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
  const today = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: TZ }).format(new Date());
  const me = user.name === "Administrateur" ? "" : ` ${firstName(user.name)}`;

  return (
    <>
      {interdit && (
        <p role="alert" className="mb-6 rounded-2xl bg-cinnabar-50 px-4 py-3 text-sm font-semibold text-cinnabar-700">
          Cette section est réservée aux administrateurs. Demandez l&apos;accès à un administrateur si vous en avez besoin.
        </p>
      )}

      {/* ---------- Accueil ---------- */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#fff6d8] p-6 sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-brand-300/45 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 right-40 size-56 rounded-full bg-[#ffd9c2]/60 blur-2xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-brand-800 first-letter:uppercase">{today}</p>
            <h1 className="mt-2 text-[30px] font-extrabold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[40px]">
              {hello}
              {me}{" "}
              <Hand className="inline size-8 -translate-y-1 -rotate-12 text-brand-600 sm:size-9" strokeWidth={2} aria-hidden />
            </h1>
            <p className="mt-3 text-[17px] leading-relaxed text-ink/75">
              {waitingTotal === 0 ? (
                <>Tout le monde a reçu une réponse. Belle journée à vous&nbsp;!</>
              ) : (
                <>
                  <b className="font-extrabold text-ink">
                    {waitingTotal} {waitingTotal > 1 ? "personnes attendent" : "personne attend"} une réponse
                  </b>
                  {lateCount > 0 ? <>, dont {lateCount} depuis plus de 2 jours.</> : "."}{" "}
                  {oldest && (
                    <>
                      On commence par <b className="font-bold text-ink">{firstName(oldest.name)}</b>, qui attend {waitingFr(oldest.at)}&nbsp;?
                    </>
                  )}
                </>
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {oldest ? (
                <ButtonLink href={oldest.kind === "devis" ? `/devis/${oldest.id}` : `/messages/${oldest.id}`}>
                  Répondre à {firstName(oldest.name)} <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
              ) : (
                <ButtonLink href="/realisations/nouveau">
                  <Sparkles className="size-4" aria-hidden /> Ajouter une réalisation
                </ButtonLink>
              )}
              <ButtonLink href="/devis?statut=NEW" variant="secondary">
                Voir toutes les demandes
              </ButtonLink>
            </div>
          </div>

          {waiting.length > 0 && (
            <div className="flex items-center gap-3 self-start rounded-2xl bg-white/70 px-4 py-3 backdrop-blur lg:self-end" aria-hidden>
              <div className="flex -space-x-2.5">
                {waiting.slice(0, 5).map((w) => (
                  <Avatar key={w.kind + w.id} name={w.name} />
                ))}
              </div>
              <span className="text-sm font-semibold text-ink/70">
                {waitingTotal > 5 ? `+${waitingTotal - 5} autres` : "en attente"}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ---------- Le mois en chiffres ---------- */}
      <h2 className="mb-4 mt-10 text-[17px] font-extrabold tracking-[-0.01em] text-ink">Ces 30 derniers jours</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        <Kpi label="Demandes de devis" value={devisNow} prev={devisPrev} href="/devis" icon={Inbox} />
        <Kpi label="Devis gagnés" value={wonNow} prev={wonPrev} href="/devis?statut=WON" icon={Trophy} tint="#d3efe5" ink="#0b5e48" />
        <Kpi label="Messages reçus" value={msgNow} prev={msgPrev} href="/messages" icon={Mail} tint="#dbe8fb" ink="#1f4d8a" />
        <Kpi label="Clics vers WhatsApp" value={waNow} prev={waPrev} icon={MessageCircle} tint="#d3efe5" ink="#0b5e48" />
      </div>

      <div className="mt-3 grid gap-3 sm:mt-5 sm:gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3 sm:space-y-5">
          {/* ---------- Ils attendent ---------- */}
          <Card>
            <CardHeader
              title="Ils attendent votre réponse"
              description={waiting.length ? "Les plus anciens en premier. Un client qui attend moins, c'est un client qui reste." : undefined}
              action={
                waiting.length ? (
                  <Link href="/devis?statut=NEW" className="whitespace-nowrap text-sm font-bold text-brand-700 hover:underline">
                    Tout voir
                  </Link>
                ) : undefined
              }
            />
            {waiting.length === 0 ? (
              <div className="flex items-center gap-4 px-5 pb-6 pt-2">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700" aria-hidden>
                  <PartyPopper className="size-5" />
                </span>
                <p className="text-[15px] text-ink/70">Personne n&apos;attend. Toutes les demandes et tous les messages ont été ouverts.</p>
              </div>
            ) : (
              <ul className="px-2 pb-2">
                {waiting.map((w) => {
                  const late = now - w.at.getTime() > 2 * DAY;
                  return (
                    <li key={w.kind + w.id}>
                      <Link
                        href={w.kind === "devis" ? `/devis/${w.id}` : `/messages/${w.id}`}
                        className="group flex items-center gap-3.5 rounded-2xl px-3 py-3 transition hover:bg-[#faf6ec]"
                      >
                        <Avatar name={w.name} size="lg" />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-baseline gap-x-2">
                            <span className="font-bold text-ink">{w.name}</span>
                            {w.country && <span className="text-[13px] text-ink/60">{countryLabel(w.country)}</span>}
                          </span>
                          <span className="block truncate text-[14px] text-ink/70">
                            {w.kind === "devis" ? (
                              <>
                                <span className="text-ink/65">a besoin de</span> {w.text}
                              </>
                            ) : (
                              <>
                                <span className="text-ink/65">a écrit :</span> « {w.text} »
                              </>
                            )}
                          </span>
                          {w.kind === "devis" && !w.qualified && (
                            <span className="mt-1 inline-block text-[12px] font-semibold text-brand-700">Quelques infos à lui demander</span>
                          )}
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-1">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[12px] font-bold",
                              late ? "bg-cinnabar-50 text-cinnabar-700" : "bg-[#f3eee3] text-ink/70",
                            )}
                          >
                            attend {waitingFr(w.at)}
                          </span>
                          <span className="text-[12px] font-semibold text-ink/65 opacity-0 transition group-hover:opacity-100">
                            {w.kind === "devis" ? "Ouvrir la demande →" : "Lire le message →"}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* ---------- Rythme ---------- */}
          <Card>
            <CardHeader
              title="Le rythme des demandes"
              description={
                thisWeek === 0
                  ? "Pas encore de demande cette semaine."
                  : `${thisWeek} demande${thisWeek > 1 ? "s" : ""} cette semaine · ${qualifiedRate} % des demandes du mois sont complètes.`
              }
            />
            <div className="px-5 pb-5 pt-2">
              <TrendLine points={weeks.map((w) => ({ label: `Semaine du ${w.start.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: TZ })}`, count: w.count }))} />
              <div className="mt-2 flex justify-between text-[12px] text-ink/65">
                <span>il y a 3 mois</span>
                <span className="font-semibold text-ink/70">cette semaine</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="min-w-0 space-y-3 sm:space-y-5">
          {/* ---------- Fil d'activité ---------- */}
          <Card>
            <CardHeader title="Ce qui s'est passé" description="Les dernières nouvelles des clients et de l'équipe." />
            {feed.length === 0 ? (
              <p className="px-5 pb-6 text-sm text-ink/65">Rien pour l&apos;instant. Les premières demandes du site apparaîtront ici.</p>
            ) : (
              <ol className="px-2 pb-3">
                {feed.map((f) => (
                  <li key={f.id}>
                    <Link href={f.href} className="flex gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-[#faf6ec]">
                      <span className="relative h-fit shrink-0">
                        <Avatar name={f.who} size="sm" />
                        <span
                          aria-hidden
                          className={cn("absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-white", f.tone === "client" ? "bg-brand-500" : "bg-emerald-500")}
                        />
                      </span>
                      <span className="min-w-0 flex-1 text-[14px] leading-snug text-ink/70">
                        {f.sentence}
                        {f.detail && <span className="mt-0.5 block truncate text-[13px] text-ink/65">{f.detail}</span>}
                        <span className="mt-0.5 block text-[12px] text-ink/65">{relativeFr(f.at)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          {/* ---------- Où en sont les devis ---------- */}
          <Card>
            <CardHeader title="De la demande au contrat" description="Combien de demandes deviennent des ventes, depuis le début. Le % montre la part qui passe à l’étape suivante." />
            <div className="px-5 pb-5 pt-1">
              <Funnel
                stages={[
                  { label: "Demandes reçues", value: totalPipeline, color: "#fbeba0", href: "/devis" },
                  { label: "Prises en charge", value: totalPipeline - (byStatus.NEW ?? 0), color: "#f7cf27", href: "/devis?statut=IN_REVIEW" },
                  { label: "Devis envoyés", value: (byStatus.QUOTE_SENT ?? 0) + (byStatus.WON ?? 0), color: "#e0b20a", href: "/devis?statut=QUOTE_SENT" },
                  { label: "Gagnés", value: byStatus.WON ?? 0, color: "#10b981", href: "/devis?statut=WON" },
                ]}
              />
              <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink/70">
                <Link href="/devis?statut=NEW" className="font-semibold hover:underline">
                  <span className="mr-1.5 inline-block size-2 rounded-full bg-cinnabar-500 align-middle" aria-hidden />
                  {byStatus.NEW ?? 0} pas encore ouverte{(byStatus.NEW ?? 0) > 1 ? "s" : ""}
                </Link>
                <Link href="/devis?statut=LOST" className="font-semibold hover:underline">
                  <span className="mr-1.5 inline-block size-2 rounded-full bg-ink/30 align-middle" aria-hidden />
                  {byStatus.LOST ?? 0} sans suite
                </Link>
              </p>
            </div>
          </Card>

          {/* ---------- D'où viennent les clients ---------- */}
          {topCountries.length > 0 && (
            <Card>
              <CardHeader title="D'où viennent vos clients" description="Demandes de devis des 3 derniers mois" />
              <ul className="px-2 pb-3">
                {topCountries.map((c, i) => (
                  <li key={c.name} className="flex items-center gap-3 rounded-2xl px-3 py-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f3eee3] text-[13px] font-extrabold text-ink/70">{i + 1}</span>
                    <span className="flex-1 font-semibold text-ink">{c.name}</span>
                    <span className="text-[14px] text-ink/65">
                      {c.n} demande{c.n > 1 ? "s" : ""}
                    </span>
                    <span className="w-14 rounded-full bg-brand-100 py-0.5 text-center text-[12px] font-bold text-brand-800">{Math.round((c.n / countryTotal) * 100)} %</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <p className="flex flex-wrap items-center gap-x-1.5 px-2 text-[13px] text-ink/60">
            <Mail className="size-4 text-ink/50" aria-hidden /> {subs} abonné{subs > 1 ? "s" : ""} à la newsletter{subsNew > 0 ? `, dont ${subsNew} ce mois-ci` : ""}.{" "}
            <Link href="/newsletter" className="font-bold text-brand-700 hover:underline">Voir la liste</Link>
          </p>
        </div>
      </div>
    </>
  );
}
