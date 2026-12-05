import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { inputCls } from "./ui-classes";

/* Champs de formulaire du dashboard (rendu serveur, valeurs par défaut) */

type Base = { name: string; label: string; hint?: string; required?: boolean; className?: string };

function Label({ htmlFor, label, required }: { htmlFor: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-bold text-ink">
      {label}
      {required && <span className="ml-0.5 text-cinnabar-700" aria-hidden>*</span>}
    </label>
  );
}
const Hint = ({ id, hint }: { id: string; hint?: string }) => (hint ? <p id={id} className="mt-1.5 text-[13px] text-ink/65">{hint}</p> : null);

export function TextField({ name, label, hint, required, className, defaultValue, type = "text", placeholder, maxLength, step, inputMode, autoComplete }: Base & { defaultValue?: string | number | null; type?: string; placeholder?: string; maxLength?: number; step?: string; inputMode?: "numeric" | "decimal" | "email" | "tel" | "url"; autoComplete?: string }) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} />
      <input id={id} name={name} type={type} defaultValue={defaultValue ?? ""} required={required} placeholder={placeholder} maxLength={maxLength} step={step} inputMode={inputMode} autoComplete={autoComplete ?? "off"} aria-describedby={hint ? `${id}-h` : undefined} className={inputCls} />
      <Hint id={`${id}-h`} hint={hint} />
    </div>
  );
}

export function TextArea({ name, label, hint, required, className, defaultValue, rows = 4, mono }: Base & { defaultValue?: string | null; rows?: number; mono?: boolean }) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} />
      <textarea id={id} name={name} rows={rows} defaultValue={defaultValue ?? ""} required={required} aria-describedby={hint ? `${id}-h` : undefined} className={cn(inputCls, "leading-relaxed", mono && "font-mono text-sm")} />
      <Hint id={`${id}-h`} hint={hint} />
    </div>
  );
}

export function SelectField({ name, label, hint, required, className, defaultValue, options }: Base & { defaultValue?: string | null; options: { value: string; label: string }[] }) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} />
      <select id={id} name={name} defaultValue={defaultValue ?? ""} required={required} aria-describedby={hint ? `${id}-h` : undefined} className={inputCls}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <Hint id={`${id}-h`} hint={hint} />
    </div>
  );
}

/** Interrupteur (case à cocher stylée, valeur "on") */
export function Toggle({ name, label, hint, defaultChecked, className }: { name: string; label: string; hint?: string; defaultChecked?: boolean; className?: string }) {
  const id = `f-${name}`;
  return (
    <div className={cn("flex items-start gap-3 rounded-xl border border-ink/10 bg-white p-3.5", className)}>
      <input id={id} name={name} type="checkbox" defaultChecked={defaultChecked} className="peer sr-only" />
      <label htmlFor={id} className="relative mt-0.5 h-6 w-11 shrink-0 cursor-pointer rounded-full bg-ink/20 transition peer-checked:bg-brand-500 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/30 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5">
        <span className="sr-only">{label}</span>
      </label>
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-bold text-ink">{label}</span>
        {hint && <span className="block text-[13px] text-ink/65">{hint}</span>}
      </label>
    </div>
  );
}

/** Champ en deux langues côte à côte (Fr / En) */
export function Bilingual({ name, label, required, defaults, area, rows, hint }: { name: string; label: string; required?: boolean; defaults?: { fr?: string | null; en?: string | null }; area?: boolean; rows?: number; hint?: string }) {
  const F = area ? TextArea : TextField;
  return (
    <fieldset className="sm:col-span-2">
      <legend className="sr-only">{label}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <F name={`${name}Fr`} label={`${label} · FR`} required={required} defaultValue={defaults?.fr} rows={rows} hint={hint} />
        <F name={`${name}En`} label={`${label} · EN`} required={required} defaultValue={defaults?.en} rows={rows} />
      </div>
    </fieldset>
  );
}

/** Bloc de formulaire avec titre */
export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-6">
      <h2 className="text-[15px] font-bold text-ink">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-ink/65">{description}</p>}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}
