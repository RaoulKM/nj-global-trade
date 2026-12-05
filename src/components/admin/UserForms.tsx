"use client";

import { KeyRound } from "lucide-react";
import { useActionState } from "react";
import { sendResetLinkAction } from "@/actions/admin/users";
import type { ActionState } from "@/lib/admin/form";
import { FormAlert, SubmitButton } from "./forms";

/** Envoi d'un lien de réinitialisation à un utilisateur (administrateurs) */
export function ResetLinkButton({ id }: { id: string }) {
  const [state, action] = useActionState<ActionState, FormData>(sendResetLinkAction, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <SubmitButton variant="secondary" pendingLabel="Envoi…"><KeyRound className="size-4" aria-hidden /> Envoyer un lien de nouveau mot de passe</SubmitButton>
      <div className="break-all"><FormAlert state={state} /></div>
    </form>
  );
}
