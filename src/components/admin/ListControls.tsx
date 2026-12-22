import Link from "next/link";
import { LayoutGrid, Rows3, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonCls, inputCls } from "./ui-classes";

/** Onglets de filtre (liens, fonctionnent sans JavaScript) */
export function FilterTabs({ tabs, current }: { tabs: { key: string; label: string; count?: number; href: string }[]; current: string }) {
  return (
    <nav aria-label="Filtrer" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-1.5 rounded-2xl bg-ink/[0.05] p-1.5">
        {tabs.map((t) => {
          const on = t.key === current;
          return (
            <li key={t.key}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex min-h-9 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm font-bold transition",
                  on ? "bg-white text-ink shadow-sm" : "text-ink/65 hover:text-ink",
                )}
              >
                {t.label}
                {t.count !== undefined && (
                  <span className={cn("rounded-full px-1.5 text-[11px] leading-5", on ? "bg-brand-500 text-ink" : "bg-ink/10")}>{t.count}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Choix d'affichage Cartes / Tableau (lien ?vue=tableau : fonctionne sans JS, gardé au rechargement) */
export function ViewToggle({ base, table }: { base: string; table: boolean }) {
  const opts = [
    { key: false, label: "Cartes", href: base, icon: LayoutGrid },
    { key: true, label: "Tableau", href: `${base}?vue=tableau`, icon: Rows3 },
  ];
  return (
    <nav aria-label="Affichage" className="mb-5">
      <ul className="inline-flex gap-1 rounded-2xl bg-ink/[0.05] p-1.5">
        {opts.map((o) => {
          const on = o.key === table;
          return (
            <li key={o.label}>
              <Link
                href={o.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex min-h-9 items-center gap-2 rounded-xl px-3.5 text-sm font-bold transition",
                  on ? "bg-white text-ink shadow-sm" : "text-ink/60 hover:text-ink",
                )}
              >
                <o.icon className={cn("size-4", on ? "text-brand-700" : "text-ink/45")} aria-hidden />
                {o.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Recherche (formulaire GET : l'URL garde la recherche, partageable) */
export function SearchBox({ q, placeholder, hidden }: { q?: string; placeholder: string; hidden?: Record<string, string | undefined> }) {
  return (
    <form role="search" className="flex w-full gap-2 sm:max-w-md">
      {hidden && Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/65" aria-hidden />
        <input type="search" name="q" defaultValue={q} placeholder={placeholder} aria-label={placeholder} className={`${inputCls} pl-10`} />
      </div>
      <button type="submit" className={buttonCls("secondary")}>Rechercher</button>
    </form>
  );
}

/** Pagination simple (précédent / suivant) */
export function Pager({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t border-ink/10 px-5 py-3 text-sm">
      <span className="text-ink/65">Page {page} sur {pages}</span>
      <div className="flex gap-2">
        {page > 1 ? <Link href={href(page - 1)} className={buttonCls("secondary", "sm")}>← Précédent</Link> : null}
        {page < pages ? <Link href={href(page + 1)} className={buttonCls("secondary", "sm")}>Suivant →</Link> : null}
      </div>
    </nav>
  );
}
