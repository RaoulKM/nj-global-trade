"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePasswordAction, type FormState } from "@/actions/admin/auth";
import { PASSWORD_HINT } from "@/lib/admin/password";
import { FormAlert, SubmitButton } from "./forms";
import { inputCls } from "./ui-classes";

export function PasswordChange() {
  const [state, action] = useActionState<FormState, FormData>(changePasswordAction, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-4">
      {[
        ["current", "Mot de passe actuel", "current-password"],
        ["password", "Nouveau mot de passe", "new-password"],
        ["confirm", "Confirmer le nouveau", "new-password"],
      ].map(([name, label, ac]) => (
        <div key={name}>
          <label htmlFor={`pw-${name}`} className="mb-1.5 block text-sm font-bold">{label}</label>
          <input id={`pw-${name}`} name={name} type="password" required autoComplete={ac} className={inputCls} />
        </div>
      ))}
      <p className="text-[13px] text-ink/65">{PASSWORD_HINT}</p>
      <FormAlert state={state} />
      <SubmitButton variant="secondary">Changer le mot de passe</SubmitButton>
    </form>
  );
}
