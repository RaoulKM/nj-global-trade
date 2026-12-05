"use client";

import { Copy, Mail, MessageCircle, Send } from "lucide-react";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { addDevisNoteAction, logWhatsappAction, sendDevisEmailAction, updateDevisAction } from "@/actions/admin/devis";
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
 * Réponse au client : modèle pré-rempli (dans sa langue), modifiable,
 * envoyé par email depuis le dashboard ou ouvert dans WhatsApp.
 */
export function DevisReply({ id, email, whatsapp, templates, locale }: { id: string; email: string | null; whatsapp: string; templates: Template[]; locale: string }) {
  const [state, action] = useActionState<ActionState, FormData>(sendDevisEmailAction, null);
  const [tpl, setTpl] = useState(templates[0]);
  const [subject, setSubject] = useState(templates[0].subject);
  const [body, setBody] = useState(templates[0].body);
  const [copied, setCopied] = useState(false);
  const uid = useId();

  const pick = (t: Template) => {
    setTpl(t);
    setSubject(t.subject);
    setBody(t.body);
  };
  const digits = whatsapp.replace(/\D/g, "");
  const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-bold">Modèle <span className="font-normal text-ink/65">(langue du client : {locale === "en" ? "anglais" : "français"})</span></p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Modèles de réponse">
          {templates.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => pick(t)}
              aria-pressed={tpl.key === t.key}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-bold transition",
                tpl.key === t.key ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink/70 hover:border-ink/40",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <form action={action} className="space-y-3">
        <input type="hidden" name="id" value={id} />
        <div>
          <label htmlFor={`${uid}-sub`} className="mb-1.5 block text-sm font-bold">Objet</label>
          <input id={`${uid}-sub`} name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor={`${uid}-body`} className="mb-1.5 block text-sm font-bold">Message</label>
          <textarea id={`${uid}-body`} name="body" rows={11} value={body} onChange={(e) => setBody(e.target.value)} className={`${inputCls} leading-relaxed`} />
          <p className="mt-1.5 text-[13px] text-ink/65">Remplacez les « … » par vos montants et délais avant d&apos;envoyer.</p>
        </div>
        <FormAlert state={state} />
        <div className="flex flex-wrap gap-2">
          {email ? (
            <SubmitButton pendingLabel="Envoi…">
              <Send className="size-4" aria-hidden /> Envoyer par email
            </SubmitButton>
          ) : (
            <p className="flex items-center gap-2 rounded-xl bg-ink/5 px-3 text-sm text-ink/65">
              <Mail className="size-4" aria-hidden /> Pas d&apos;email : répondez par WhatsApp
            </p>
          )}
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
      </form>
    </div>
  );
}
