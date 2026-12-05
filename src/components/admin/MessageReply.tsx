"use client";

import { Mail } from "lucide-react";
import { EmailComposer } from "./EmailComposer";

/** Réponse à un message du formulaire de contact : fenêtre « Nouveau message » */
export function MessageReply({ id, to, subject, greeting, clientName }: { id: string; to: string; subject: string; greeting: string; clientName: string }) {
  return (
    <div className="rounded-2xl bg-[#faf6ec] p-4">
      <p className="mb-3 text-sm text-ink/70">
        Votre réponse part aux couleurs de NJ Global Trade, avec votre signature. Son message d&apos;origine est rappelé en bas de l&apos;email.
      </p>
      <EmailComposer
        kind="message"
        id={id}
        to={to}
        subject={subject}
        initialText={`${greeting}\n\n`}
        clientName={clientName}
        trigger={
          <>
            <Mail className="size-4" aria-hidden /> Répondre par email
          </>
        }
      />
    </div>
  );
}
