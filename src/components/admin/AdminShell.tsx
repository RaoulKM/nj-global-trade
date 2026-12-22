"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Briefcase,
  ChevronRight,
  ExternalLink,
  Globe2,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Mail,
  Map,
  Menu,
  Newspaper,
  Settings,
  Tag,
  Trophy,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { logoutAction } from "@/actions/admin/auth";
import { cn } from "@/lib/utils";
import { Avatar } from "./ui";

type Item = { href: string; label: string; icon: LucideIcon; badge?: number; adminOnly?: boolean };
type Group = { title: string; items: Item[] };

type Props = {
  user: { name: string; email: string; role: "ADMIN" | "EDITOR" };
  counts: { devis: number; messages: number };
  siteUrl: string;
  children: ReactNode;
};

/** Chemin sans le préfixe interne /admin (identique côté serveur et navigateur) */
const clean = (p: string) => p.replace(/^\/admin(?=\/|$)/, "") || "/";

export function AdminShell({ user, counts, siteUrl, children }: Props) {
  const pathname = clean(usePathname());
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const groups: Group[] = [
    { title: "", items: [{ href: "/", label: "Accueil", icon: LayoutDashboard }] },
    {
      title: "Vos clients",
      items: [
        { href: "/devis", label: "Demandes de devis", icon: Inbox, badge: counts.devis },
        { href: "/messages", label: "Messages", icon: Mail, badge: counts.messages },
        { href: "/newsletter", label: "Newsletter", icon: Newspaper },
      ],
    },
    {
      title: "Votre site",
      items: [
        { href: "/realisations", label: "Réalisations", icon: Trophy },
        { href: "/services", label: "Services", icon: Briefcase },
        { href: "/tarifs", label: "Formules & tarifs", icon: Tag },
        { href: "/processus", label: "Processus", icon: ListOrdered },
        { href: "/faq", label: "FAQ", icon: HelpCircle },
      ],
    },
    {
      title: "Où vous êtes",
      items: [
        { href: "/bureaux", label: "Bureaux", icon: Map },
        { href: "/zones", label: "Zones de livraison", icon: Globe2 },
      ],
    },
    {
      title: "Équipe & réglages",
      items: [
        { href: "/parametres", label: "Paramètres", icon: Settings, adminOnly: true },
        { href: "/utilisateurs", label: "Équipe", icon: Users, adminOnly: true },
      ],
    },
  ];

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  // Fil d'Ariane : rubrique › page › (nouveau | détail)
  const all = groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));
  const current = all.filter((i) => isActive(i.href)).sort((a, b) => b.href.length - a.href.length)[0];
  const crumbs: { label: string; href?: string }[] = isActive("/compte")
    ? [{ label: "Mon compte" }]
    : current
      ? [
          ...(current.group ? [{ label: current.group }] : []),
          { label: current.label, href: pathname === current.href ? undefined : current.href },
          ...(pathname === current.href ? [] : [{ label: pathname.endsWith("/nouveau") ? "Nouveau" : "Détail" }]),
        ]
      : [];
  const waiting = counts.devis + counts.messages;

  const nav = (
    <nav aria-label="Navigation du dashboard" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {groups.map((g) => {
        const items = g.items.filter((i) => !i.adminOnly || user.role === "ADMIN");
        if (!items.length) return null;
        return (
          <div key={g.title}>
            {g.title && <p className="px-3 pb-1.5 text-[12px] font-semibold text-ink/65">{g.title}</p>}
            <ul className="space-y-0.5">
              {items.map((i) => {
                const active = isActive(i.href);
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex min-h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-semibold transition",
                        active
                          ? "bg-brand-100 text-ink before:absolute before:-left-3 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-brand-500"
                          : "text-ink/70 hover:bg-[#f3eee3] hover:text-ink",
                      )}
                    >
                      <i.icon className={cn("size-[18px] shrink-0", active ? "text-brand-700" : "text-ink/45 group-hover:text-ink/70")} aria-hidden />
                      <span className="flex-1 truncate">{i.label}</span>
                      {!!i.badge && (
                        <span
                          className={cn(
                            "min-w-6 rounded-full px-1.5 text-center text-[11px] font-extrabold leading-5",
                            "bg-cinnabar-700 text-white",
                          )}
                        >
                          {i.badge > 99 ? "99+" : i.badge}
                          <span className="sr-only"> nouveau(x)</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-[#ebe5d8] p-3">
      <a
        href={siteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-1 flex min-h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-semibold text-ink/70 hover:bg-[#f3eee3] hover:text-ink"
      >
        <ExternalLink className="size-[18px]" aria-hidden /> Voir le site
      </a>
      <Link
        href="/compte"
        aria-current={isActive("/compte") ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 transition",
          isActive("/compte") ? "bg-brand-100" : "hover:bg-[#f3eee3]",
        )}
      >
        <Avatar name={user.name} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-ink">{user.name}</span>
          <span className="block truncate text-xs text-ink/60">{user.role === "ADMIN" ? "Administrateur" : "Éditeur"} · mon compte</span>
        </span>
      </Link>
      <form action={logoutAction}>
        <button type="submit" className="mt-1 flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-[14px] font-semibold text-ink/60 hover:bg-[#f3eee3] hover:text-ink">
          <LogOut className="size-[18px]" aria-hidden /> Se déconnecter
        </button>
      </form>
    </div>
  );

  const brand = (
    <Link href="/" className="flex items-center gap-3 px-5 py-5" aria-label="NJ Global — accueil du tableau de bord">
      <Image src="/images/logo.webp" alt="" width={520} height={243} className="h-10 w-auto" priority />
      <span className="rounded-full bg-[#f3eee3] px-2 py-0.5 text-[11px] font-bold text-ink/60">Espace équipe</span>
    </Link>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      {/* Barre latérale (ordinateur) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#ebe5d8] bg-[#fffdf8] lg:flex">
        {brand}
        {nav}
        {footer}
      </aside>

      {/* Barre de navigation du haut (toutes tailles) */}
      <header className="sticky top-0 z-30 border-b border-[#ebe5d8] bg-[#fffdf8]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[100rem] items-center gap-3 px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Ouvrir le menu"
            aria-expanded={open}
            className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f3eee3] text-ink transition hover:bg-[#ebe5d8] lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <Link href="/" aria-label="Accueil du tableau de bord" className="shrink-0 lg:hidden">
            <Image src="/images/logo.webp" alt="" width={520} height={243} className="h-8 w-auto" />
          </Link>

          <nav aria-label="Fil d'Ariane" className="hidden min-w-0 flex-1 sm:block">
            <ol className="flex items-center gap-1.5 text-sm">
              {crumbs.map((c, i) => {
                const last = i === crumbs.length - 1;
                return (
                  <li key={i} className="flex min-w-0 items-center gap-1.5">
                    {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-ink/30" aria-hidden />}
                    {c.href ? (
                      <Link href={c.href} className="truncate font-semibold text-ink/60 transition hover:text-ink">{c.label}</Link>
                    ) : (
                      <span aria-current={last ? "page" : undefined} className={cn("truncate", last ? "font-bold text-ink" : "font-semibold text-ink/45")}>{c.label}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href={siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-10 items-center gap-2 rounded-xl px-3 text-[13px] font-bold text-ink/70 transition hover:bg-[#f3eee3] hover:text-ink md:inline-flex"
            >
              <ExternalLink className="size-4" aria-hidden /> Voir le site
            </a>
            <Link
              href={counts.devis > 0 || counts.messages === 0 ? "/devis" : "/messages"}
              aria-label={waiting > 0 ? `${waiting} demande(s) ou message(s) non lu(s)` : "Aucune nouveauté"}
              className="relative flex size-10 items-center justify-center rounded-xl text-ink/70 transition hover:bg-[#f3eee3] hover:text-ink"
            >
              <Bell className="size-[18px]" aria-hidden />
              {waiting > 0 && (
                <span className="absolute right-1 top-1 min-w-[18px] rounded-full bg-cinnabar-700 px-1 text-center text-[10px] font-extrabold leading-[18px] text-white ring-2 ring-[#fffdf8]" aria-hidden>
                  {waiting > 99 ? "99+" : waiting}
                </span>
              )}
            </Link>
            <Link href="/compte" aria-label="Mon compte" className="flex items-center gap-2.5 rounded-xl p-1 transition hover:bg-[#f3eee3] sm:pr-3">
              <Avatar name={user.name} size="sm" />
              <span className="hidden text-[13px] font-bold text-ink xl:block">{user.name}</span>
            </Link>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" aria-label="Fermer le menu" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[85%] max-w-72 flex-col bg-[#fffdf8] shadow-2xl">
            <div className="flex items-center justify-between pr-3">
              {brand}
              <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le menu" className="flex size-11 items-center justify-center rounded-xl text-ink hover:bg-[#f3eee3]">
                <X className="size-5" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}

      <main id="contenu" className="mx-auto w-full max-w-[100rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
