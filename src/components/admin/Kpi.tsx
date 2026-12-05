import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Chiffre clé : valeur, période et comparaison honnête avec la période précédente */
export function Kpi({ label, value, unit, prev, hint, href, positiveIsGood = true }: { label: string; value: number; unit?: string; prev?: number; hint?: string; href?: string; positiveIsGood?: boolean }) {
  let delta: { text: string; tone: "up" | "down" | "flat" } | null = null;
  if (prev !== undefined) {
    if (prev === 0 && value === 0) delta = { text: "stable", tone: "flat" };
    else if (prev === 0) delta = { text: `+${value}`, tone: "up" };
    else {
      const pct = Math.round(((value - prev) / prev) * 100);
      delta = { text: `${pct > 0 ? "+" : ""}${pct} %`, tone: pct > 0 ? "up" : pct < 0 ? "down" : "flat" };
    }
  }
  const good = delta && delta.tone !== "flat" && (delta.tone === "up") === positiveIsGood;
  const Icon = delta?.tone === "up" ? ArrowUpRight : delta?.tone === "down" ? ArrowDownRight : Minus;

  const body = (
    <>
      <p className="text-[13px] font-semibold text-ink/65">{label}</p>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="display text-4xl leading-none text-ink tabular-nums sm:text-5xl">{value.toLocaleString("fr-FR")}</span>
        {unit && <span className="text-lg font-bold text-ink/65">{unit}</span>}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
        {delta && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-bold",
              delta.tone === "flat" ? "bg-ink/5 text-ink/65" : good ? "bg-emerald-50 text-emerald-700" : "bg-cinnabar-50 text-cinnabar-700",
            )}
          >
            <Icon className="size-3.5" aria-hidden />
            {delta.text}
          </span>
        )}
        {hint && <span className="text-ink/65">{hint}</span>}
      </div>
    </>
  );
  const cls = "block rounded-2xl border border-ink/10 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]";
  return href ? (
    <Link href={href} className={cn(cls, "transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
