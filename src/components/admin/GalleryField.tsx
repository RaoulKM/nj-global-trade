"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { getUploadSignature } from "@/actions/admin/upload";
import { buttonCls, inputCls } from "./ui-classes";

/** Galerie d'images supplémentaires (ordre modifiable), envoyée en JSON dans `name` */
export function GalleryField({ name, defaultValue = [] }: { name: string; defaultValue?: string[] }) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const add = (u: string) => setUrls((l) => (l.length >= 12 ? l : [...l, u]));
  const move = (i: number, d: -1 | 1) =>
    setUrls((l) => {
      const n = [...l];
      const j = i + d;
      if (j < 0 || j >= n.length) return l;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const upload = async (files: FileList) => {
    setError(null);
    setBusy(true);
    try {
      const sig = await getUploadSignature();
      if (!sig) throw new Error("L'envoi d'images n'est pas configuré (Cloudinary) : ajoutez les images par leur adresse.");
      for (const f of Array.from(files).slice(0, 12 - urls.length)) {
        if (!f.type.startsWith("image/") || f.size > 10 * 1024 * 1024) continue;
        const body = new FormData();
        body.append("file", f);
        body.append("api_key", sig.key);
        body.append("timestamp", String(sig.timestamp));
        body.append("folder", sig.folder);
        body.append("signature", sig.signature);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloud}/image/upload`, { method: "POST", body });
        const data = await res.json();
        if (res.ok) add(String(data.secure_url).replace("/upload/", "/upload/f_auto,q_auto/"));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Envoi impossible");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  };

  return (
    <div className="sm:col-span-2">
      <p className="mb-1.5 text-sm font-bold text-ink">Galerie <span className="font-normal text-ink/65">({urls.length}/12)</span></p>
      <input type="hidden" name={name} value={JSON.stringify(urls)} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {urls.map((u, i) => (
          <li key={`${u}-${i}`} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-neutral-100 ring-1 ring-ink/10">
            <Image src={u} alt={`Image ${i + 1}`} fill sizes="200px" className="object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/70 to-transparent p-1.5">
              <span className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Déplacer l'image ${i + 1} vers la gauche`} className="flex size-8 items-center justify-center rounded-lg bg-white/90 text-ink disabled:opacity-40"><ArrowLeft className="size-4" /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === urls.length - 1} aria-label={`Déplacer l'image ${i + 1} vers la droite`} className="flex size-8 items-center justify-center rounded-lg bg-white/90 text-ink disabled:opacity-40"><ArrowRight className="size-4" /></button>
              </span>
              <button type="button" onClick={() => setUrls((l) => l.filter((_, k) => k !== i))} aria-label={`Retirer l'image ${i + 1}`} className="flex size-8 items-center justify-center rounded-lg bg-cinnabar-700 text-white"><X className="size-4" /></button>
            </div>
          </li>
        ))}
        {urls.length < 12 && (
          <li>
            <input ref={file} id={`${name}-files`} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => e.target.files && upload(e.target.files)} />
            <label htmlFor={`${name}-files`} className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-ink/20 text-sm font-bold text-ink/65 hover:border-brand-600 hover:text-ink">
              {busy ? <Loader2 className="size-6 animate-spin" aria-label="Envoi en cours" /> : <ImagePlus className="size-6" aria-hidden />}
              Ajouter des images
            </label>
          </li>
        )}
      </ul>
      <div className="mt-3 flex gap-2">
        <input value={manual} onChange={(e) => setManual(e.target.value.trim())} placeholder="…ou coller l'adresse d'une image (https://… ou /images/…)" aria-label="Adresse d'une image" className={inputCls} />
        <button type="button" className={buttonCls("secondary")} onClick={() => { if (manual.startsWith("/") || manual.startsWith("https://")) { add(manual); setManual(""); } }}>
          Ajouter
        </button>
      </div>
      {error && <p className="mt-2 text-[13px] font-semibold text-cinnabar-700" role="alert">{error}</p>}
    </div>
  );
}
