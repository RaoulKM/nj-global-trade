"use client";

import { Copy, Mail, MessageCircle } from "lucide-react";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { addDevisNoteAction, logWhatsappAction, updateDevisAction } from "@/actions/admin/devis";
import { EmailComposer } from "./EmailComposer";
import type { ActionState } from "@/lib/admin/form";
import { cn } from "@/lib/utils";
import { FormAlert, SubmitButton } from "./forms";
import { buttonCls, inputCls } from "./ui-classes";

type Opt = { value: string; label: string };

/** Statut et responsable d'une demande */
export function DevisStatusForm({ id, status, assignedToId, statuses, users }: { id: string; status: string; assignedToId: string | null; statuses: Opt[]; users: Opt[] }) {
  const [state, action] = useActionState<ActionState, FormData>(updateDevisAction, null);
  const uid = useId();
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor={`${uid}-s`} className="mb-1.5 block text-sm font-bold">Statut</label>
        <select id={`${uid}-s`} name="status" defaultValue={status} className={inputCls}>
          {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${uid}-a`} className="mb-1.5 block text-sm font-bold">Responsable</label>
        <select id={`${uid}-a`} name="assignedToId" defaultValue={assignedToId ?? ""} className={inputCls}>
          <option value="">— Personne —</option>
          {users.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
        </select>
      </div>
      <FormAlert state={state} />
      <SubmitButton className="w-full">Mettre à jour</SubmitButton>
    </form>
  );
}

/** Note interne */
export function DevisNoteForm({ id }: { id: string }) {
  const [state, action] = useActionState<ActionState, FormData>(addDevisNoteAction, null);
  const ref = useRef<HTMLFormElement>(null);
  const uid = useId();
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`${uid}-n`} className="sr-only">Note interne</label>
      <textarea id={`${uid}-n`} name="note" rows={3} placeholder="Ajouter une note interne (prix fournisseur, échange téléphonique…)" className={inputCls} />
      <FormAlert state={state} />
      <SubmitButton variant="secondary" pendingLabel="Ajout…">Ajouter la note</SubmitButton>
    </form>
  );
}

type Template = { key: string; label: string; subject: string; body: string };

/**
 * Réponse au client :
 * - email : fenêtre « Nouveau message » (modèles, mise en forme, aperçu, envoi)
 * - WhatsApp : modèle pré-rempli (dans sa langue), modifiable, ouvert dans WhatsApp ou copié
 */
export function DevisReply({ id, email, whatsapp, templates, locale, clientName }: { id: string; email: string | null; whatsapp: string; templates: Template[]; locale: string; clientName: string }) {
  const [tpl, setTpl] = useState(templates[0]);
  const [body, setBody] = useState(templates[0].body);
  const [copied, setCopied] = useState(false);
  const uid = useId();

  const pick = (t: Template) => {
    setTpl(t);
    setBody(t.body);
  };
  const digits = whatsapp.replace(/\D/g, "");
  const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#faf6ec] p-4">
        <p className="text-[15px] font-extrabold text-ink">Par email</p>
        {email ? (
          <>
            <p className="mb-3 mt-0.5 text-sm text-ink/70">
              Un message aux couleurs de NJ Global Trade, avec modèles, mise en forme et aperçu avant l&apos;envoi. Langue du client : {locale === "en" ? "anglais" : "français"}.
            </p>
            <EmailComposer
              kind="devis"
              id={id}
              to={email}
              subject={templates[0].subject}
              templates={templates}
              clientName={clientName}
              trigger={
                <>
                  <Mail className="size-4" aria-hidden /> Écrire un email
                </>
              }
            />
          </>
        ) : (
          <p className="mt-0.5 text-sm text-ink/70">Ce client n&apos;a pas donné d&apos;email : répondez-lui par WhatsApp.</p>
        )}
      </div>

      <div>
        <p className="text-[15px] font-extrabold text-ink">Par WhatsApp</p>
        <div className="mb-3 mt-2 flex flex-wrap gap-2" role="group" aria-label="Modèles WhatsApp">
          {templates.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => pick(t)}
              aria-pressed={tpl.key === t.key}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[13px] font-bold transition",
                tpl.key === t.key ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink/70 hover:border-ink/40",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label htmlFor={`${uid}-wa`} className="sr-only">Message WhatsApp</label>
        <textarea id={`${uid}-wa`} rows={8} value={body} onChange={(e) => setBody(e.target.value)} className={`${inputCls} leading-relaxed`} />
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              const fd = new FormData();
              fd.set("id", id);
              fd.set("label", tpl.label);
              void logWhatsappAction(fd);
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0e7a5f] px-4 text-sm font-bold text-white hover:bg-[#0b664f]"
          >
            <MessageCircle className="size-4" aria-hidden /> Ouvrir dans WhatsApp
          </a>
          <button
            type="button"
            className={buttonCls("ghost")}
            onClick={async () => {
              await navigator.clipboard.writeText(body).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            <Copy className="size-4" aria-hidden /> {copied ? "Copié !" : "Copier"}
          </button>
        </div>
      </div>
    </div>
  );
}
