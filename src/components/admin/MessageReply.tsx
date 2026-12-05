"use client";

import { Send } from "lucide-react";
import { useActionState, useId } from "react";
import { replyMessageAction } from "@/actions/admin/inbox";
import type { ActionState } from "@/lib/admin/form";
import { FormAlert, SubmitButton } from "./forms";
import { inputCls } from "./ui-classes";

export function MessageReply({ id, subject, greeting }: { id: string; subject: string; greeting: string }) {
  const [state, action] = useActionState<ActionState, FormData>(replyMessageAction, null);
  const uid = useId();
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor={`${uid}-s`} className="mb-1.5 block text-sm font-bold">Objet</label>
        <input id={`${uid}-s`} name="subject" defaultValue={subject} className={inputCls} />
      </div>
      <div>
        <label htmlFor={`${uid}-b`} className="mb-1.5 block text-sm font-bold">Réponse</label>
        <textarea id={`${uid}-b`} name="body" rows={8} defaultValue={`${greeting}\n\n`} className={`${inputCls} leading-relaxed`} />
        <p className="mt-1.5 text-[13px] text-ink/65">Votre nom et le message d&apos;origine sont ajoutés automatiquement en bas de l&apos;email.</p>
      </div>
      <FormAlert state={state} />
      <SubmitButton pendingLabel="Envoi…"><Send className="size-4" aria-hidden /> Envoyer la réponse</SubmitButton>
    </form>
  );
}
