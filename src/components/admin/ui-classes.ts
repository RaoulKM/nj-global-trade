import { cn } from "@/lib/utils";

export type Variant = "primary" | "secondary" | "ghost" | "danger";
const variants: Record<Variant, string> = {
  primary: "bg-brand-500 text-ink hover:bg-brand-400 shadow-[0_6px_16px_-8px_rgb(247_202_15/0.9)]",
  secondary: "border border-ink/15 bg-white text-ink hover:border-ink/30 hover:bg-neutral-50",
  ghost: "text-ink/70 hover:bg-ink/5 hover:text-ink",
  danger: "bg-cinnabar-700 text-white hover:bg-cinnabar-500",
};
export const buttonCls = (variant: Variant = "primary", size: "md" | "sm" = "md") =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition disabled:pointer-events-none disabled:opacity-55",
    size === "md" ? "min-h-11 px-4 text-sm" : "min-h-9 px-3 text-[13px]",
    variants[variant],
  );


export const inputCls =
  "block w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-[15px] text-ink shadow-[0_1px_0_rgb(0_0_0/0.03)] outline-none transition placeholder:text-ink/35 focus:border-brand-600 focus:ring-4 focus:ring-brand-500/25 disabled:bg-neutral-100 aria-[invalid=true]:border-cinnabar-500";
