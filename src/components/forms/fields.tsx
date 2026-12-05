"use client";

import { ChevronDown } from "lucide-react";
import { useLocale } from "next-intl";
import { forwardRef, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { getCountries } from "@/lib/countries";
import { cn } from "@/lib/utils";

/**
 * Champs de formulaire.
 * tone="dark"  → fond noir, bordure jaune (section contact de la maquette)
 * tone="light" → fond blanc (page devis)
 */
type Tone = "dark" | "light";

const inputBase = (tone: Tone, invalid?: boolean) =>
  cn(
    "w-full rounded-xl border px-4 py-3.5 text-[15px] outline-none transition duration-200",
    tone === "dark"
      ? "border-brand-500/90 bg-transparent text-white placeholder:text-white/40 focus:border-brand-400 focus:bg-white/[0.04] focus:ring-4 focus:ring-brand-500/20"
      : "border-line bg-white text-ink placeholder:text-ink-subtle/60 focus:border-brand-500 focus:ring-4 focus:ring-brand-100",
    invalid && (tone === "dark" ? "border-red-400 focus:border-red-400" : "border-red-600 focus:border-red-600"),
  );

export function Field({
  label,
  error,
  tone = "light",
  children,
  className,
  htmlFor,
  required,
}: {
  label: string;
  error?: string;
  tone?: Tone;
  children: ReactNode;
  className?: string;
  htmlFor: string;
  required?: boolean;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={cn("mb-2 block text-[15px] font-medium", tone === "dark" ? "text-white" : "text-ink")}>
        {label}
        {required && <span className={tone === "dark" ? "text-brand-500" : "text-brand-700"} aria-hidden> *</span>}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} className={cn("mt-1.5 text-sm font-medium", tone === "dark" ? "text-red-300" : "text-red-700")}>
          {error}
        </p>
      )}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, ComponentProps<"input"> & { tone?: Tone; invalid?: boolean }>(
  function TextInput({ tone = "light", invalid, className, ...props }, ref) {
    return <input ref={ref} className={cn(inputBase(tone, invalid), className)} aria-invalid={invalid} aria-describedby={invalid && props.id ? `${props.id}-error` : undefined} {...props} />;
  },
);

export const TextArea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea"> & { tone?: Tone; invalid?: boolean }>(
  function TextArea({ tone = "light", invalid, className, ...props }, ref) {
    return <textarea ref={ref} className={cn(inputBase(tone, invalid), "min-h-36 resize-y", className)} aria-invalid={invalid} aria-describedby={invalid && props.id ? `${props.id}-error` : undefined} {...props} />;
  },
);

export const Select = forwardRef<HTMLSelectElement, ComponentProps<"select"> & { tone?: Tone; invalid?: boolean }>(
  function Select({ tone = "light", invalid, className, children, ...props }, ref) {
    return (
      <div className="relative min-w-0">
        <select
          ref={ref}
          className={cn(inputBase(tone, invalid), "appearance-none pr-12", tone === "dark" && "[&>option]:text-ink", className)}
          aria-invalid={invalid}
          aria-describedby={invalid && props.id ? `${props.id}-error` : undefined}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className={cn("pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2", tone === "dark" ? "text-brand-500" : "text-ink-subtle")} />
      </div>
    );
  },
);

/** Liste des pays (prioritaires en haut), noms dans la langue du visiteur */
export const CountrySelect = forwardRef<
  HTMLSelectElement,
  ComponentProps<"select"> & { tone?: Tone; invalid?: boolean; placeholder: string }
>(function CountrySelect({ placeholder, ...props }, ref) {
  const locale = useLocale();
  // Noms générés côté navigateur uniquement : Node et Chrome n'ont pas exactement
  // les mêmes traductions, ce qui provoquerait une erreur d'hydratation.
  const [{ priority, others }, setList] = useState<ReturnType<typeof getCountries>>({ priority: [], others: [] });
  useEffect(() => setList(getCountries(locale)), [locale]);
  return (
    <Select ref={ref} defaultValue="" {...props}>
      <option value="" disabled>
        {placeholder}
      </option>
      <optgroup label="—">
        {priority.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </optgroup>
      <optgroup label="A – Z">
        {others.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </optgroup>
    </Select>
  );
});

/** Champ anti-spam invisible */
export const Honeypot = forwardRef<HTMLInputElement, ComponentProps<"input">>(function Honeypot(props, ref) {
  return (
    <input
      ref={ref}
      type="text"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden
      className="absolute -left-[9999px] h-0 w-0 opacity-0"
      {...props}
    />
  );
});
