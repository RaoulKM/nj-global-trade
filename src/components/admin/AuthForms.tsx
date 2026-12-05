"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useActionState, useId, useState } from "react";
import { loginAction, requestResetAction, resetPasswordAction, type FormState } from "@/actions/admin/auth";
import { PASSWORD_HINT } from "@/lib/admin/password";
import { inputCls } from "./ui-classes";
import { FormAlert, SubmitButton } from "./forms";

function PasswordInput({ id, name, autoComplete, describedBy }: { id: string; name: string; autoComplete: string; describedBy?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={show ? "text" : "password"}
        required
        autoComplete={autoComplete}
        aria-describedby={describedBy}
        className={`${inputCls} pr-12`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        aria-pressed={show}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink/65 hover:text-ink"
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

const label = "mb-1.5 block text-sm font-bold text-ink";

export function LoginForm() {
  const [state, action] = useActionState<FormState, FormData>(loginAction, null);
  const id = useId();
  return (
    <form action={action} className="space-y-5" noValidate>
      <div>
        <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.02em]">Content de vous revoir</h1>
        <p className="mt-2 text-sm text-ink/65">Connectez-vous pour retrouver les demandes de vos clients.</p>
      </div>
      <FormAlert state={state} />
      <div>
        <label htmlFor={`${id}-email`} className={label}>Email</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="username"
          defaultValue={state?.fields?.email}
          className={inputCls}
        />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor={`${id}-password`} className={label}>Mot de passe</label>
          <Link href="/mot-de-passe-oublie" className="mb-1.5 text-sm font-semibold text-brand-700 hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>
        <PasswordInput id={`${id}-password`} name="password" autoComplete="current-password" />
      </div>
      <SubmitButton className="w-full" pendingLabel="Connexion…">Se connecter</SubmitButton>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState<FormState, FormData>(requestResetAction, null);
  const id = useId();
  return (
    <form action={action} className="space-y-5" noValidate>
      <div>
        <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.02em]">Mot de passe oublié</h1>
        <p className="mt-2 text-sm text-ink/65">Indiquez votre email : nous vous envoyons un lien pour en choisir un nouveau.</p>
      </div>
      <FormAlert state={state} />
      {!state?.ok && (
        <>
          <div>
            <label htmlFor={`${id}-email`} className={label}>Email</label>
            <input id={`${id}-email`} name="email" type="email" required autoComplete="email" className={inputCls} />
          </div>
          <SubmitButton className="w-full" pendingLabel="Envoi…">Envoyer le lien</SubmitButton>
        </>
      )}
      <p className="text-center text-sm">
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">← Retour à la connexion</Link>
      </p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState<FormState, FormData>(resetPasswordAction, null);
  const id = useId();
  return (
    <form action={action} className="space-y-5" noValidate>
      <div>
        <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.02em]">Nouveau mot de passe</h1>
        <p className="mt-2 text-sm text-ink/65">Choisissez un mot de passe que vous n&apos;utilisez nulle part ailleurs.</p>
      </div>
      <FormAlert state={state} />
      {state?.ok ? (
        <Link href="/login" className="flex min-h-11 w-full items-center justify-center rounded-xl bg-brand-500 text-sm font-bold text-ink">
          Se connecter
        </Link>
      ) : (
        <>
          <input type="hidden" name="token" value={token} />
          <div>
            <label htmlFor={`${id}-pw`} className={label}>Nouveau mot de passe</label>
            <PasswordInput id={`${id}-pw`} name="password" autoComplete="new-password" describedBy={`${id}-hint`} />
            <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-ink/65">{PASSWORD_HINT}</p>
          </div>
          <div>
            <label htmlFor={`${id}-confirm`} className={label}>Confirmer</label>
            <PasswordInput id={`${id}-confirm`} name="confirm" autoComplete="new-password" />
          </div>
          <SubmitButton className="w-full">Enregistrer</SubmitButton>
        </>
      )}
    </form>
  );
}
