"use client";

import Image from "next/image";
import { Check, Copy, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { SOCIAL_PATHS } from "@/content/social-paths";

/**
 * WeChat ne propose pas de lien web vers un profil : on affiche l'identifiant
 * (à copier) et, s'il est renseigné, le QR code à scanner dans l'application.
 */
export function WeChatButton({ id, qr, className }: { id: string; qr?: string | null; className?: string }) {
  const t = useTranslations("Social");
  const dialog = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
    } catch {
      /* presse-papiers indisponible : l'identifiant reste sélectionnable */
    }
  };

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} aria-label={t("wechatOpen")} className={className}>
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden fill="currentColor">
          <path d={SOCIAL_PATHS.wechat} />
        </svg>
      </button>

      <dialog
        ref={dialog}
        aria-label={t("wechatTitle")}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="map-dialog m-auto w-[min(100%-1.5rem,24rem)] rounded-3xl border border-white/10 bg-ink p-0 text-white shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
      >
        <div className="relative p-6 text-center">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={t("close")}
            className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#07c160] text-white">
            <svg viewBox="0 0 24 24" className="size-8" aria-hidden fill="currentColor">
              <path d={SOCIAL_PATHS.wechat} />
            </svg>
          </span>
          <p className="display mt-4 text-3xl">{t("wechatTitle")}</p>

          {qr && (
            <div className="mx-auto mt-5 w-48 rounded-2xl bg-white p-3">
              <Image src={qr} alt={t("wechatQrAlt")} width={384} height={384} className="h-auto w-full" />
              <p className="mt-2 text-xs font-semibold text-ink">{t("wechatScan")}</p>
            </div>
          )}

          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-white/60">{t("wechatId")}</p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <code className="select-all rounded-xl bg-white/[0.07] px-4 py-2.5 font-mono text-lg font-bold text-brand-500">{id}</code>
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? t("copied") : t("copy")}
              className="flex size-11 items-center justify-center rounded-xl bg-white/10 transition hover:bg-white/20"
            >
              {copied ? <Check className="size-5 text-[#07c160]" /> : <Copy className="size-5" />}
            </button>
          </div>
          <p className="mt-1 min-h-5 text-sm text-[#07c160]" role="status">{copied ? t("copied") : ""}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/70">{qr ? t("wechatHowQr") : t("wechatHow")}</p>
        </div>
      </dialog>
    </>
  );
}
