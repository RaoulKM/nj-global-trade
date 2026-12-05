"use client";

import dynamic from "next/dynamic";
import { ExternalLink, LocateFixed, Map as MapIcon, MapPin, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { RouteState } from "./OfficeMap";

export type MapOffice = {
  city: string;
  country: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
};

// Leaflet (~40 Ko) n'est téléchargé qu'à l'ouverture de la carte
const OfficeMap = dynamic(() => import("./OfficeMap"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

function MapSkeleton() {
  const t = useTranslations("Contact");
  return (
    <div className="flex h-full items-center justify-center bg-ink-800 text-sm text-white/70">
      <span className="mr-3 size-4 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" aria-hidden />
      {t("mapLoading")}
    </div>
  );
}

/**
 * Bouton "Voir sur la carte" → fenêtre intégrée (pas de redirection vers Google Maps) :
 * carte OpenStreetMap, position de l'agence, itinéraire depuis la position du visiteur.
 */
export function OfficeMapButton({ office, variant = "icon", className }: { office: MapOffice; variant?: "icon" | "link"; className?: string }) {
  const t = useTranslations("Contact");
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState<RouteState>({ status: "idle" });
  const hasCoords = office.latitude != null && office.longitude != null;

  const show = () => {
    setOpen(true);
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };
  const close = useCallback(() => dialog.current?.close(), []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      setOpen(false);
      setRoute({ status: "idle" });
      document.documentElement.style.overflow = "";
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const askRoute = () => {
    if (!("geolocation" in navigator)) return setRoute({ status: "denied" });
    setRoute({ status: "locating" });
    navigator.geolocation.getCurrentPosition(
      (pos) => setRoute({ status: "routing", from: [pos.coords.latitude, pos.coords.longitude] }),
      () => setRoute({ status: "denied" }),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };

  const external = hasCoords
    ? `https://www.openstreetmap.org/directions?route=%3B${office.latitude}%2C${office.longitude}#map=15/${office.latitude}/${office.longitude}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${office.address}, ${office.city}`)}`;
  const title = t("mapTitle", { city: office.city });

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={show}
          aria-label={`${t("mapOpen")} — ${office.city}`}
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-ink transition hover:rotate-6 hover:scale-105",
            className,
          )}
        >
          <MapIcon className="size-6" />
        </button>
      ) : (
        <button type="button" onClick={show} className={cn("text-left", className)}>
          {office.city}, {office.country}
          <span className="sr-only"> — {t("mapOpen")}</span>
        </button>
      )}

      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(e) => e.target === dialog.current && close()}
        className="map-dialog m-auto w-[min(100%-1.5rem,56rem)] overflow-hidden rounded-3xl border border-white/10 bg-ink p-0 text-white shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5 sm:p-6">
          <div className="min-w-0">
            <p className="display text-2xl text-white sm:text-3xl">{title}</p>
            <p className="mt-1 flex gap-2 text-sm text-white/75">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
              <span>{office.address}, {office.city}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={t("mapClose")}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="relative h-[min(60vh,28rem)] bg-ink-800" data-lenis-prevent>
          {open && hasCoords ? (
            <OfficeMap
              lat={office.latitude!}
              lng={office.longitude!}
              label={office.city}
              route={route}
              onRoute={setRoute}
            />
          ) : open ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-white/75">{t("mapNoCoords")}</div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="min-h-5 text-sm text-white/80" role="status" aria-live="polite">
            {route.status === "locating" && t("mapLocating")}
            {route.status === "routing" && t("mapRouting")}
            {route.status === "done" && t("mapDistance", { km: route.km, min: route.min })}
            {route.status === "denied" && t("mapDenied")}
            {route.status === "error" && t("mapRouteError")}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {hasCoords && (
              <button
                type="button"
                onClick={askRoute}
                disabled={route.status === "locating" || route.status === "routing"}
                className="btn-gold inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-extrabold disabled:opacity-60"
              >
                <LocateFixed className="size-4" aria-hidden />
                {t("mapRoute")}
              </button>
            )}
            <a
              href={external}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-4 text-sm font-semibold transition hover:bg-white/10"
            >
              <ExternalLink className="size-4" aria-hidden />
              {t("mapExternal")}
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
