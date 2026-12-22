import { cn } from "@/lib/utils";

/* Squelettes de chargement du dashboard (même forme que les vraies pages → pas de saut à l'affichage) */

export function Bone({ className }: { className?: string }) {
  return <span aria-hidden className={cn("block animate-pulse rounded-lg bg-[#ece5d6] motion-reduce:animate-none", className)} />;
}

const card = "rounded-[22px] border border-[#ebe5d8] bg-white";

function Loading({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Chargement…</span>
      {children}
    </div>
  );
}

/** Page de liste ou de formulaire : en-tête, filtres, lignes */
export function PageSkeleton() {
  return (
    <Loading>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Bone className="h-9 w-56" />
          <Bone className="h-4 w-80 max-w-full" />
        </div>
        <Bone className="h-11 w-44 rounded-xl" />
      </div>
      <Bone className="mb-5 h-12 w-72 max-w-full rounded-2xl" />
      <div className={cn(card, "divide-y divide-[#f0ebe0]")}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4">
            <Bone className="size-10 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className="h-4 w-1/3" />
              <Bone className="h-3 w-1/2" />
            </div>
            <Bone className="hidden h-6 w-20 rounded-full sm:block" />
            <Bone className="hidden h-4 w-16 md:block" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** Accueil du tableau de bord : bandeau, 4 chiffres, blocs */
export function OverviewSkeleton() {
  return (
    <Loading>
      <div className="rounded-[28px] bg-[#fff6d8] p-6 sm:p-8">
        <Bone className="h-4 w-32 bg-[#f3e6b8]" />
        <Bone className="mt-4 h-10 w-56 bg-[#f3e6b8]" />
        <Bone className="mt-4 h-5 w-96 max-w-full bg-[#f3e6b8]" />
        <div className="mt-6 flex gap-2">
          <Bone className="h-11 w-48 rounded-xl bg-[#f3e6b8]" />
          <Bone className="h-11 w-44 rounded-xl bg-[#f3e6b8]" />
        </div>
      </div>
      <Bone className="mb-4 mt-10 h-5 w-40" />
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={cn(card, "p-5")}>
            <div className="flex items-center justify-between">
              <Bone className="h-4 w-28" />
              <Bone className="size-9 rounded-full" />
            </div>
            <Bone className="mt-4 h-9 w-12" />
            <Bone className="mt-4 h-3.5 w-40 max-w-full" />
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:mt-5 sm:gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="space-y-3 sm:space-y-5">
          <div className={cn(card, "p-5")}>
            <Bone className="h-5 w-52" />
            <div className="mt-5 flex items-center gap-4">
              <Bone className="size-12 shrink-0 rounded-full" />
              <Bone className="h-4 w-2/3" />
            </div>
          </div>
          <div className={cn(card, "p-5")}>
            <Bone className="h-5 w-48" />
            <Bone className="mt-2 h-4 w-64 max-w-full" />
            <Bone className="mt-6 h-40 w-full rounded-2xl" />
          </div>
        </div>
        <div className={cn(card, "space-y-5 p-5")}>
          <Bone className="h-5 w-40" />
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex gap-3">
              <Bone className="size-8 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Bone className="h-4 w-3/4" />
                <Bone className="h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Loading>
  );
}
