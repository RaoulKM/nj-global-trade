"use client";

import { TriangleAlert } from "lucide-react";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import type { ActionState } from "@/lib/admin/form";
import { FormAlert, SubmitButton } from "./forms";

/**
 * Formulaire d'édition générique : envoie l'action serveur, affiche le résultat
 * et la liste des champs à corriger. Barre d'enregistrement collante en bas.
 */
export function ActionForm({
  action,
  children,
  submitLabel = "Enregistrer",
  extra,
}: {
  action: (state: ActionState, fd: FormData) => Promise<ActionState>;
  children: ReactNode;
  submitLabel?: string;
  extra?: ReactNode;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state?.errors || state?.error) box.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [state]);

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <div ref={box}>
        {state?.errors && Object.keys(state.errors).length > 0 ? (
          <div role="alert" className="rounded-xl bg-cinnabar-50 px-4 py-3 text-sm text-cinnabar-700">
            <p className="flex items-center gap-2 font-bold"><TriangleAlert className="size-4" aria-hidden /> Quelques champs sont à corriger :</p>
            <ul className="mt-1.5 list-disc pl-10">
              {Object.entries(state.errors).map(([k, v]) => <li key={k}>{v}</li>)}
            </ul>
          </div>
        ) : (
          <FormAlert state={state} />
        )}
      </div>
      {children}
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-ink/10 bg-[#f6f5f1]/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
        {extra}
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
