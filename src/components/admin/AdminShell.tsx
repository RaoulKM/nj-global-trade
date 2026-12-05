"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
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
  Trophy,
  UserCircle,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { logoutAction } from "@/actions/admin/auth";
import { cn } from "@/lib/utils";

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
    { title: "Pilotage", items: [{ href: "/", label: "Tableau de bord", icon: LayoutDashboard }] },
    {
      title: "Demandes",
      items: [
        { href: "/devis", label: "Devis", icon: Inbox, badge: counts.devis },
        { href: "/messages", label: "Messages", icon: Mail, badge: counts.messages },
        { href: "/newsletter", label: "Newsletter", icon: Newspaper },
      ],
    },
    {
      title: "Contenu du site",
      items: [
        { href: "/realisations", label: "Réalisations", icon: Trophy },
        { href: "/services", label: "Services", icon: Briefcase },
        { href: "/processus", label: "Processus", icon: ListOrdered },
        { href: "/faq", label: "FAQ", icon: HelpCircle },
      ],
    },
    {
      title: "Présence",
      items: [
        { href: "/bureaux", label: "Bureaux", icon: Map },
        { href: "/zones", label: "Zones de livraison", icon: Globe2 },
      ],
    },
    {
      title: "Réglages",
      items: [
        { href: "/parametres", label: "Paramètres", icon: Settings, adminOnly: true },
        { href: "/utilisateurs", label: "Utilisateurs", icon: Users, adminOnly: true },
      ],
    },
  ];

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  const nav = (
    <nav aria-label="Navigation du dashboard" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {groups.map((g) => {
        const items = g.items.filter((i) => !i.adminOnly || user.role === "ADMIN");
        if (!items.length) return null;
        return (
          <div key={g.title}>
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">{g.title}</p>
            <ul className="space-y-0.5">
              {items.map((i) => {
                const active = isActive(i.href);
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex min-h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-semibold transition",
                        active ? "bg-brand-500 text-ink" : "text-white/75 hover:bg-white/[0.07] hover:text-white",
                      )}
                    >
                      <i.icon className="size-[18px] shrink-0" aria-hidden />
                      <span className="flex-1 truncate">{i.label}</span>
                      {!!i.badge && (
                        <span
                          className={cn(
                            "min-w-6 rounded-full px-1.5 text-center text-[11px] font-extrabold leading-5",
                            active ? "bg-ink text-white" : "bg-cinnabar-500 text-white",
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
    <div className="border-t border-white/10 p-3">
      <a
        href={siteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-1 flex min-h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-semibold text-white/75 hover:bg-white/[0.07] hover:text-white"
      >
        <ExternalLink className="size-[18px]" aria-hidden /> Voir le site
      </a>
      <Link
        href="/compte"
        aria-current={isActive("/compte") ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 transition",
          isActive("/compte") ? "bg-white/10" : "hover:bg-white/[0.07]",
        )}
      >
        <UserCircle className="size-8 shrink-0 text-brand-500" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-white">{user.name}</span>
          <span className="block truncate text-xs text-white/55">{user.role === "ADMIN" ? "Administrateur" : "Éditeur"}</span>
        </span>
      </Link>
      <form action={logoutAction}>
        <button type="submit" className="mt-1 flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-[14px] font-semibold text-white/75 hover:bg-white/[0.07] hover:text-white">
          <LogOut className="size-[18px]" aria-hidden /> Se déconnecter
        </button>
      </form>
    </div>
  );

  const brand = (
    <Link href="/" className="flex items-center gap-3 px-5 py-5" aria-label="NJ Global — tableau de bord">
      <Image src="/images/logo-light.webp" alt="" width={520} height={243} className="h-10 w-auto" priority />
    </Link>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      {/* Barre latérale (ordinateur) */}
      <aside className="grain fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-ink lg:flex">
        {brand}
        {nav}
        {footer}
      </aside>

      {/* Barre du haut (mobile / tablette) */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/10 bg-ink px-4 lg:hidden">
        <Link href="/" aria-label="Tableau de bord">
          <Image src="/images/logo-light.webp" alt="" width={520} height={243} className="h-9 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir le menu"
          aria-expanded={open}
          className="relative flex size-11 items-center justify-center rounded-xl bg-white/10 text-white"
        >
          <Menu className="size-5" />
          {counts.devis + counts.messages > 0 && <span className="absolute right-2 top-2 size-2.5 rounded-full bg-cinnabar-500" aria-hidden />}
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-ink/60" aria-label="Fermer le menu" onClick={() => setOpen(false)} />
          <aside className="grain absolute inset-y-0 left-0 flex w-[85%] max-w-72 flex-col bg-ink">
            <div className="flex items-center justify-between pr-3">
              {brand}
              <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le menu" className="flex size-11 items-center justify-center rounded-xl text-white hover:bg-white/10">
                <X className="size-5" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}

      <main id="contenu" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
