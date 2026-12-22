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

      {/* Barre du haut (mobile / tablette) */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#ebe5d8] bg-[#fffdf8]/95 px-4 backdrop-blur lg:hidden">
        <Link href="/" aria-label="Accueil du tableau de bord">
          <Image src="/images/logo.webp" alt="" width={520} height={243} className="h-9 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir le menu"
          aria-expanded={open}
          className="relative flex size-11 items-center justify-center rounded-xl bg-[#f3eee3] text-ink"
        >
          <Menu className="size-5" />
          {counts.devis + counts.messages > 0 && <span className="absolute right-2 top-2 size-2.5 rounded-full bg-cinnabar-500" aria-hidden />}
        </button>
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
