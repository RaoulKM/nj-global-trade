"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { sendNewsletter as subscribeNewsletter } from "@/lib/post-form";

/**
 * Newsletter (footer, présent sur toutes les pages) : volontairement sans librairie
 * de formulaire ni d'animation → quelques centaines d'octets de JS seulement.
 * La validation définitive reste faite côté serveur (Zod dans l'action).
 */
export function NewsletterForm() {
  const t = useTranslations("Footer");
  const tv = useTranslations("Validation");
  const tc = useTranslations("Contact");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error" | "invalid">("idle");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus("invalid");
    setStatus("sending");
    const res = await subscribeNewsletter({ email, website: String(data.get("website") ?? "") }, locale);
    setStatus(res.ok ? "done" : "error");
    if (res.ok) form.reset();
  };

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-3" noValidate>
      <label htmlFor="nl-email" className="block text-[15px] font-medium text-white">
        {t("newsPlaceholder")}
      </label>
      <input
        id="nl-email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="exemple@email.com"
        aria-invalid={status === "invalid" || undefined}
        aria-describedby={status === "invalid" ? "nl-error" : undefined}
        className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/40 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/20"
      />
      {/* Anti-spam */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {status === "invalid" && (
        <p id="nl-error" className="text-xs font-medium text-red-300">
          {tv("email")}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold disabled:opacity-60"
      >
        {status === "sending" && <Loader2 className="size-4 animate-spin" />}
        {t("subscribe")}
      </button>

      <p role="status" className="min-h-5 text-sm">
        {status === "done" && (
          <span className="flex items-center gap-2 text-emerald-300">
            <CheckCircle2 className="size-4" /> {t("subscribed")}
          </span>
        )}
        {status === "error" && <span className="text-red-300">{tc("error")}</span>}
      </p>
    </form>
  );
}
