"use client";

import Image from "next/image";
import { ImageUp, Link2, Loader2, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { getUploadSignature } from "@/actions/admin/upload";
import { buttonCls, inputCls } from "./ui-classes";

const MAX_MB = 10;

/**
 * Champ image : envoi direct vers Cloudinary (si configuré) ou chemin / URL saisi à la main.
 * La valeur finale est envoyée au formulaire dans un champ caché `name`.
 */
export function ImageField({ name, label, defaultValue = "", required, hint }: { name: string; label: string; defaultValue?: string | null; required?: boolean; hint?: string }) {
  const id = useId();
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const upload = async (f: File) => {
    setError(null);
    if (!f.type.startsWith("image/")) return setError("Choisissez une image (JPG, PNG, WebP).");
    if (f.size > MAX_MB * 1024 * 1024) return setError(`Image trop lourde (${MAX_MB} Mo maximum).`);
    setBusy(true);
    try {
      const sig = await getUploadSignature();
      if (!sig) {
        setManual(true);
        throw new Error("L'envoi d'images n'est pas configuré (Cloudinary). Indiquez plutôt l'adresse de l'image.");
      }
      const body = new FormData();
      body.append("file", f);
      body.append("api_key", sig.key);
      body.append("timestamp", String(sig.timestamp));
      body.append("folder", sig.folder);
      body.append("signature", sig.signature);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloud}/image/upload`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? "Envoi refusé");
      // Version optimisée automatiquement (format et qualité adaptés au navigateur)
      setUrl(String(data.secure_url).replace("/upload/", "/upload/f_auto,q_auto/"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Envoi impossible");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  };

  const valid = url.startsWith("/") || url.startsWith("https://");

  return (
    <div>
      <p className="mb-1.5 block text-sm font-bold text-ink" id={`${id}-label`}>
        {label}
        {required && <span className="ml-0.5 text-cinnabar-700" aria-hidden>*</span>}
      </p>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-ink/20 bg-neutral-50 p-4 sm:flex-row sm:items-center">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-ink/10 sm:w-48">
          {valid ? (
            <Image src={url} alt="" fill sizes="200px" className="object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-xs text-ink/65">Aucune image</span>
          )}
          {busy && (
            <span className="absolute inset-0 flex items-center justify-center bg-white/80">
              <Loader2 className="size-6 animate-spin text-brand-700" aria-label="Envoi en cours" />
            </span>
          )}
        </div>
        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap gap-2">
            <input ref={file} type="file" accept="image/*" className="sr-only" id={`${id}-file`} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            <label htmlFor={`${id}-file`} className={`${buttonCls("secondary", "sm")} cursor-pointer`}>
              <ImageUp className="size-4" aria-hidden /> {url ? "Remplacer" : "Téléverser"}
            </label>
            <button type="button" onClick={() => setManual((m) => !m)} className={buttonCls("ghost", "sm")} aria-expanded={manual}>
              <Link2 className="size-4" aria-hidden /> Adresse
            </button>
            {url && (
              <button type="button" onClick={() => setUrl("")} className={buttonCls("ghost", "sm")}>
                <Trash2 className="size-4" aria-hidden /> Retirer
              </button>
            )}
          </div>
          {manual && (
            <input
              aria-labelledby={`${id}-label`}
              value={url}
              onChange={(e) => setUrl(e.target.value.trim())}
              placeholder="https://… ou /images/…"
              className={inputCls}
            />
          )}
          <p className="text-[13px] text-ink/65">{hint ?? "JPG, PNG ou WebP, 10 Mo maximum. Format paysage conseillé."}</p>
          {error && <p className="text-[13px] font-semibold text-cinnabar-700" role="alert">{error}</p>}
        </div>
      </div>
    </div>
  );
}
