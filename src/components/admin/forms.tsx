"use client";

import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";
import { buttonCls } from "./ui-classes";

/** Bouton d'envoi qui affiche un chargement tant que l'action serveur tourne */
export function SubmitButton({
  children,
  pendingLabel = "Enregistrement…",
  variant = "primary",
  className,
  name,
  value,
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} aria-disabled={pending} className={cn(buttonCls(variant), className)}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {pending ? pendingLabel : children}
    </button>
  );
}

/** Message de résultat d'un formulaire (succès ou erreur), annoncé aux lecteurs d'écran */
export function FormAlert({ state }: { state: { ok?: boolean; error?: string; message?: string } | null }) {
  if (!state || (!state.error && !state.message)) return null;
  const error = Boolean(state.error);
  return (
    <div
      role={error ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold",
        error ? "bg-cinnabar-50 text-cinnabar-700" : "bg-emerald-50 text-emerald-800",
      )}
    >
      {error ? <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />}
      <span>{state.error ?? state.message}</span>
    </div>
  );
}
