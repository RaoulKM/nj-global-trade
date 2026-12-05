import { getTranslations } from "next-intl/server";
import { SOCIAL_PATHS } from "@/content/social-paths";
import type { SiteSettingsData } from "@/lib/data";
import { cn } from "@/lib/utils";
import { WeChatButton } from "./WeChatButton";

const NETWORKS = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "tiktok", label: "TikTok" },
  { key: "youtube", label: "YouTube" },
] as const;

export function SocialIcon({ name, className }: { name: keyof typeof SOCIAL_PATHS | "linkedin"; className?: string }) {
  if (name === "linkedin") {
    // Pictogramme simple (Simple Icons ne fournit plus ce logo)
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
        <rect x="2" y="9" width="4.2" height="13" rx="0.6" />
        <circle cx="4.1" cy="4.6" r="2.4" />
        <path d="M9 9h4v1.9c.6-1.1 2-2.2 4.1-2.2 4 0 4.9 2.6 4.9 6V22h-4.2v-6.4c0-1.6-.1-3.6-2.2-3.6-2.2 0-2.5 1.7-2.5 3.5V22H9z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d={SOCIAL_PATHS[name]} />
    </svg>
  );
}

/** Icônes des réseaux renseignés dans les paramètres (+ WeChat en fenêtre) */
export async function SocialLinks({ settings, className }: { settings: SiteSettingsData; className?: string }) {
  const t = await getTranslations("Social");
  const btn =
    "flex size-11 items-center justify-center rounded-xl bg-white/[0.06] text-white/85 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-brand-500 hover:text-ink hover:ring-brand-500";
  const links = NETWORKS.filter((n) => settings[n.key]);
  if (!links.length && !settings.wechat) return null;

  return (
    <div className={className}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/60">{t("follow")}</p>
      <ul className="mt-3 flex flex-wrap gap-2.5">
        {links.map((n) => (
          <li key={n.key}>
            <a
              href={settings[n.key]!}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${n.label} — NJ Global Trade`}
              className={btn}
            >
              <SocialIcon name={n.key} className="size-5" />
            </a>
          </li>
        ))}
        {settings.wechat && (
          <li>
            <WeChatButton id={settings.wechat} qr={settings.wechatQr} className={cn(btn, "hover:bg-[#07c160] hover:text-white hover:ring-[#07c160]")} />
          </li>
        )}
      </ul>
    </div>
  );
}
