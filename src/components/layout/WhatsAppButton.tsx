"use client";

import { useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { trackEvent } from "@/actions/public";
import { analyticsAllowed } from "@/lib/consent";
import { whatsappLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

/**
 * Bouton WhatsApp flottant (cahier des charges §12) — clics comptés pour le dashboard.
 * Se retire quand une zone [data-wa-hide] est à l'écran (section contact, footer)
 * pour ne jamais recouvrir de contenu ni faire doublon.
 */
export function WhatsAppButton({ number }: { number: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const visible = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
        setHidden(visible.size > 0);
      },
      { threshold: 0.05 },
    );
    const observe = () => document.querySelectorAll("[data-wa-hide]").forEach((el) => io.observe(el));
    observe();
    // nouvelles zones après navigation
    const t = setTimeout(observe, 400);
    return () => {
      clearTimeout(t);
      io.disconnect();
      visible.clear();
    };
  }, [pathname]);

  const message =
    locale === "en"
      ? "Hello NJ Global Trade, I would like some information about your services."
      : "Bonjour NJ Global Trade, je souhaite avoir des informations sur vos services.";

  return (
    <aside aria-label="WhatsApp">
      <a
        href={whatsappLink(number, message)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={locale === "en" ? "Chat on WhatsApp" : "Discuter sur WhatsApp"}
        aria-hidden={hidden || undefined}
        tabIndex={hidden ? -1 : 0}
        onClick={() => analyticsAllowed() && trackEvent("whatsapp_click", pathname, locale)}
        className={cn(
          "anim-pop fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_10px_30px_-6px_rgb(14_122_95/0.7)] transition-[transform,opacity] duration-500 hover:scale-110 sm:bottom-7 sm:right-7 sm:size-16",
          hidden && "pointer-events-none translate-y-4 scale-50 opacity-0",
        )}
        style={{ ["--delay" as string]: "1.2s" }}
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-whatsapp-light opacity-25 [animation-duration:2.5s]" aria-hidden />
        <svg viewBox="0 0 32 32" className="relative size-7 sm:size-8" fill="currentColor" aria-hidden>
          <path d="M16.04 3C9.06 3 3.4 8.66 3.4 15.64c0 2.23.58 4.41 1.69 6.33L3.3 28.7l6.9-1.76a12.6 12.6 0 0 0 5.84 1.44h.01c6.97 0 12.64-5.66 12.64-12.64 0-3.38-1.32-6.55-3.7-8.94A12.56 12.56 0 0 0 16.04 3Zm0 23.1h-.01a10.5 10.5 0 0 1-5.35-1.47l-.38-.23-4.1 1.05 1.1-3.99-.25-.41a10.44 10.44 0 0 1-1.6-5.6c0-5.790 4.71-10.5 10.5-10.5 2.8 0 5.44 1.1 7.420 3.08a10.43 10.43 0 0 1 3.07 7.43c0 5.79-4.71 10.5-10.4 10.5Zm5.76-7.86c-.32-.16-1.870-.92-2.16-1.03-.29-.1-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.18.21-.37.24-.68.08-.32-.16-1.33-.49-2.54-1.57-.94-.84-1.57-1.87-1.75-2.19-.18-.32-.02-.49.14-.65.14-.14.32-.37.47-.55.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.63 0 1.55 1.13 3.05 1.29 3.26.16.21 2.22 3.39 5.38 4.75.75.32 1.34.52 1.8.66.76.24 1.44.2 1.99.12.61-.09 1.87-.76 2.13-1.5.26-.74.26-1.37.18-1.5-.08-.13-.29-.21-.61-.37Z" />
        </svg>
      </a>
    </aside>
  );
}
