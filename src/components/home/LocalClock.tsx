"use client";

import { useEffect, useState } from "react";

/**
 * Heure locale en direct d'un bureau.
 * Rendu serveur : "--:--" (pour éviter tout écart serveur/navigateur),
 * puis l'heure réelle dès que la page est active, mise à jour chaque minute.
 */
export function LocalClock({ timeZone, locale, className }: { timeZone: string; locale: string; className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    let interval: ReturnType<typeof setInterval> | undefined;
    // aligne la mise à jour sur le début de chaque minute
    const timeout = setTimeout(() => {
      tick();
      interval = setInterval(tick, 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [timeZone, locale]);

  return (
    <time className={className} suppressHydrationWarning aria-live="off">
      {time ?? "--:--"}
    </time>
  );
}
