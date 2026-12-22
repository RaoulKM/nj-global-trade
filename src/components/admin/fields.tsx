import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputCls } from "./ui-classes";

/* Champs de formulaire du dashboard (rendu serveur, valeurs par défaut) */

type Base = { name: string; label: string; hint?: string; required?: boolean; className?: string };

/** « Titre · FR » → libellé + pastille de langue */
function Label({ htmlFor, label, required }: { htmlFor: string; label: string; required?: boolean }) {
  const m = label.match(/^(.*) · (FR|EN)$/);
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-center gap-2 text-[13px] font-bold text-ink/80">
      <span>
        {m ? m[1] : label}
        {required && <span className="ml-0.5 text-cinnabar-700" aria-hidden>*</span>}
      </span>
      {m && (
        <span className={cn("rounded-md px-1.5 py-px text-[10px] font-extrabold tracking-wider", m[2] === "FR" ? "bg-[#e8eefc] text-[#2a4a9a]" : "bg-[#fde8e4] text-cinnabar-700")}>
          {m[2]}
        </span>
      )}
    </label>
  );
}
const Hint = ({ id, hint }: { id: string; hint?: string }) => (hint ? <p id={id} className="mt-1.5 text-[12.5px] leading-snug text-ink/55">{hint}</p> : null);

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
      <div className="relative">
        <select id={id} name={name} defaultValue={defaultValue ?? ""} required={required} aria-describedby={hint ? `${id}-h` : undefined} className={cn(inputCls, "cursor-pointer appearance-none pr-10")}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/45" aria-hidden />
      </div>
      <Hint id={`${id}-h`} hint={hint} />
    </div>
  );
}

/** Interrupteur (case à cocher stylée, valeur "on") */
export function Toggle({ name, label, hint, defaultChecked, className }: { name: string; label: string; hint?: string; defaultChecked?: boolean; className?: string }) {
  const id = `f-${name}`;
  return (
    <div className={cn("flex items-start gap-3 rounded-xl border border-[#e3dccb] bg-[#fffdf8] p-4 transition has-[:checked]:border-brand-500/60 has-[:checked]:bg-brand-50", className)}>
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

/**
 * Bloc de formulaire : titre + description à gauche, champs à droite quand la place le permet
 * (requête de conteneur → reste en colonne dans les espaces étroits)
 */
export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="@container">
      <div className="grid gap-4 @4xl:grid-cols-[15rem_minmax(0,1fr)] @4xl:gap-8">
        <div className="@4xl:pt-5">
          <h2 className="flex items-center gap-2.5 text-[16px] font-extrabold tracking-[-0.01em] text-ink">
            <span className="h-4 w-1 rounded-full bg-brand-500" aria-hidden />
            {title}
          </h2>
          {description && <p className="mt-1 text-[13.5px] leading-relaxed text-ink/60 @4xl:pl-3.5">{description}</p>}
        </div>
        <div className="grid gap-x-5 gap-y-6 rounded-[20px] border border-[#ebe5d8] bg-white p-5 shadow-[0_1px_2px_rgb(60_40_0/0.04),0_10px_30px_-18px_rgb(60_40_0/0.12)] sm:grid-cols-2 sm:p-6">
          {children}
        </div>
      </div>
    </section>
  );
}
