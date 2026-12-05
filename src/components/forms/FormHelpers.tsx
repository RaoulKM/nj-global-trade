"use client";

import { m } from "framer-motion";
import { AlertTriangle, Mail, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { whatsappLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

/**
 * Si l'envoi échoue, le prospect n'est jamais perdu :
 * il peut renvoyer sa demande (déjà rédigée) sur WhatsApp ou par email.
 */
export function SendFallback({
  whatsapp,
  email,
  summary,
  subject,
  tone = "light",
}: {
  whatsapp: string;
  email: string;
  summary: string;
  subject: string;
  tone?: "light" | "dark";
}) {
  const t = useTranslations("Contact");
  return (
    <m.div
      role="alert"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-2xl border p-5",
        tone === "dark" ? "border-red-400/40 bg-red-500/10 text-white" : "border-red-200 bg-red-50 text-ink",
      )}
    >
      <p className="flex items-center gap-2 font-bold">
        <AlertTriangle className={cn("size-5 shrink-0", tone === "dark" ? "text-red-300" : "text-red-600")} />
        {t("errorTitle")}
      </p>
      <p className={cn("mt-1 text-sm", tone === "dark" ? "text-white/80" : "text-ink-muted")}>{t("errorText")}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <a
          href={whatsappLink(whatsapp, summary)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-whatsapp px-5 text-sm font-semibold text-white"
        >
          <MessageCircle className="size-4" /> {t("errorWhatsapp")}
        </a>
        <a
          href={`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`}
          className={cn(
            "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold",
            tone === "dark" ? "border-white/30 text-white" : "border-line text-ink",
          )}
        >
          <Mail className="size-4" /> {t("errorEmail")}
        </a>
      </div>
    </m.div>
  );
}

/** Phrase de consentement sous les formulaires, avec lien vers la politique de confidentialité */
export function ConsentNote({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const t = useTranslations("Contact");
  return (
    <p className={cn("text-xs leading-relaxed", tone === "dark" ? "text-white/70" : "text-ink-subtle", className)}>
      {t.rich("consent", {
        link: (chunks) => (
          <Link href="/confidentialite" className={cn("underline underline-offset-2", tone === "dark" ? "text-white" : "text-ink")}>
            {chunks}
          </Link>
        ),
      })}
    </p>
  );
}
