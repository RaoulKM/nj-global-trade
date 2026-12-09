import { Download } from "lucide-react";
import { HK, hk, hkPdfs } from "@/content/hong-kong";
import { cn } from "@/lib/utils";

/**
 * Boutons de téléchargement de la fiche Hong Kong : une version par langue.
 * - tone "dark" : sur fond noir · "light" : sur fond clair
 * - variant "compact" : « Fiche PDF · Français » / « Fiche PDF · English »
 *   variant "large" : « Télécharger · Français · 116 Ko »
 */
export function HkPdfLinks({
  locale,
  tone = "dark",
  variant = "compact",
  className,
}: {
  locale: string;
  tone?: "dark" | "light";
  variant?: "compact" | "large";
  className?: string;
}) {
  const en = locale === "en";
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:flex-wrap", className)}>
      {hkPdfs(locale).map((pdf, i) => {
        const primary = variant === "large" && i === 0;
        return (
          <a
            key={pdf.lang}
            href={pdf.href}
            download={pdf.fileName}
            hrefLang={pdf.lang}
            type="application/pdf"
            className={cn(
              "inline-flex items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 text-sm font-extrabold transition",
              primary
                ? tone === "dark"
                  ? "btn-gold"
                  : "bg-ink text-white hover:bg-ink-700"
                : tone === "dark"
                  ? "border-2 border-white/30 text-white hover:border-brand-500 hover:text-brand-400"
                  : "border-2 border-ink text-ink hover:bg-ink hover:text-white",
            )}
          >
            <Download className={cn("size-4", primary && tone === "light" && "text-brand-500")} aria-hidden />
            <span>
              {variant === "large" ? hk(HK.pdfButton, locale) : hk(HK.pdfShort, locale)} ·{" "}
              <span lang={pdf.lang}>{pdf.label}</span>
              {variant === "large" && <span className="font-semibold opacity-70"> · {en ? pdf.sizeEn : pdf.sizeFr}</span>}
            </span>
          </a>
        );
      })}
    </div>
  );
}
