import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Chiffre clé, dit avec des mots :
 *   13  demandes de devis
 *   ↗ 2 de plus que le mois précédent
 */
export function Kpi({
  label,
  value,
  unit,
  prev,
  hint,
  href,
  icon: Icon,
  tint = "#fdf6d6",
  ink = "#594805",
  positiveIsGood = true,
}: {
  label: string;
  value: number;
  unit?: string;
  prev?: number;
  hint?: string;
  href?: string;
  icon?: LucideIcon;
  tint?: string;
  ink?: string;
  positiveIsGood?: boolean;
}) {
  let delta: { text: string; tone: "up" | "down" | "flat" } | null = null;
  if (prev !== undefined) {
    const diff = value - prev;
    if (diff === 0) delta = { text: "autant que le mois précédent", tone: "flat" };
    else delta = { text: `${Math.abs(diff)} de ${diff > 0 ? "plus" : "moins"} que le mois précédent`, tone: diff > 0 ? "up" : "down" };
  }
  const good = delta && delta.tone !== "flat" && (delta.tone === "up") === positiveIsGood;
  const Arrow = delta?.tone === "up" ? ArrowUpRight : delta?.tone === "down" ? ArrowDownRight : Minus;

  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold leading-snug text-ink/70 sm:text-[14px]">{label}</p>
        {Icon && (
          <span className="flex size-9 items-center justify-center rounded-full" style={{ background: tint, color: ink }}>
            <Icon className="size-[18px]" aria-hidden />
          </span>
        )}
      </div>
      <p className="mt-1 flex items-baseline gap-1">
        <span className="text-[32px] sm:text-[40px] font-extrabold leading-none tracking-[-0.03em] text-ink tabular-nums">{value.toLocaleString("fr-FR")}</span>
        {unit && <span className="text-lg font-bold text-ink/60">{unit}</span>}
      </p>
      <p className="mt-3 flex items-start gap-1.5 text-[13px] leading-snug">
        {delta && (
          <>
            <span
              className={cn(
                "mt-px flex size-[18px] shrink-0 items-center justify-center rounded-full",
                delta.tone === "flat" ? "bg-ink/[0.06] text-ink/60" : good ? "bg-emerald-100 text-emerald-800" : "bg-cinnabar-50 text-cinnabar-700",
              )}
            >
              <Arrow className="size-3" aria-hidden />
            </span>
            <span className={cn(delta.tone === "flat" ? "text-ink/65" : good ? "text-emerald-800" : "text-cinnabar-700", "font-semibold")}>{delta.text}</span>
          </>
        )}
        {!delta && hint && <span className="text-ink/65">{hint}</span>}
      </p>
    </>
  );
  const cls =
    "block rounded-[22px] border border-[#ebe5d8] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgb(60_40_0/0.04),0_8px_24px_-12px_rgb(60_40_0/0.08)]";
  return href ? (
    <Link href={href} className={cn(cls, "transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-[0_14px_30px_-14px_rgb(60_40_0/0.22)]")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
