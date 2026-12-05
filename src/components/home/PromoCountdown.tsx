"use client";

import { useEffect, useState } from "react";

/** « Plus que 3 j 4 h 12 min » — se met à jour chaque minute, disparaît à la fin de l'offre */
export function PromoCountdown({ endsAt, locale, className }: { endsAt: string; locale: string; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const end = new Date(endsAt).getTime();
  const en = locale === "en";
  const dateLabel = new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", { day: "numeric", month: "long", timeZone: "Africa/Douala" }).format(end);

  // Avant hydratation : la date de fin (rendu identique serveur / navigateur)
  if (now === null) return <span className={className}>{en ? `Until ${dateLabel}` : `Jusqu'au ${dateLabel}`}</span>;

  const left = end - now;
  if (left <= 0) return <span className={className}>{en ? "Offer ended" : "Offre terminée"}</span>;
  const d = Math.floor(left / 86_400_000);
  const h = Math.floor((left % 86_400_000) / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const parts = d > 0 ? `${d} ${en ? "d" : "j"} ${h} h` : h > 0 ? `${h} h ${m} min` : `${m} min`;
  return (
    <span className={className}>
      {en ? `Ends in ${parts}` : `Plus que ${parts}`}
      <span className="sr-only"> ({en ? `until ${dateLabel}` : `jusqu'au ${dateLabel}`})</span>
    </span>
  );
}
