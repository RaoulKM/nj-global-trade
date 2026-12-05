"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { buttonCls } from "./ui-classes";
import { SubmitButton } from "./forms";

/**
 * Action destructive en deux temps : le bouton ouvre une confirmation,
 * qui seule déclenche l'action serveur.
 * La fenêtre est rendue dans <body> (portail) : souvent placée dans un formulaire d'édition,
 * elle ne doit pas créer de <form> imbriqué (HTML invalide → le bouton enverrait le mauvais formulaire).
 */
export function ConfirmAction({
  action,
  hidden,
  label,
  title,
  text,
  confirmLabel = "Supprimer",
  variant = "danger",
  size = "md",
  icon,
}: {
  action: (formData: FormData) => void | Promise<void>;
  hidden?: Record<string, string>;
  label: ReactNode;
  title: string;
  text: string;
  confirmLabel?: string;
  variant?: "danger" | "secondary" | "ghost";
  size?: "md" | "sm";
  icon?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className={buttonCls(variant, size)}
      >
        {icon}
        {label}
      </button>
      {mounted &&
        createPortal(
          <dialog
            ref={ref}
            aria-label={title}
            onClick={(e) => e.target === ref.current && ref.current?.close()}
            className="map-dialog m-auto w-[min(100%-1.5rem,28rem)] rounded-2xl p-0 shadow-2xl backdrop:bg-ink/60"
          >
            <form action={action} className="p-6">
              {hidden &&
                Object.entries(hidden).map(([k, v]) => (
                  <input key={k} type="hidden" name={k} value={v} />
                ))}
              <div className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-cinnabar-50 text-cinnabar-700">
                  <TriangleAlert className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-lg font-bold text-ink">{title}</p>
                  <p className="mt-1 text-sm text-ink/65">{text}</p>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => ref.current?.close()}
                  className={buttonCls("secondary")}
                >
                  Annuler
                </button>
                <SubmitButton variant="danger" pendingLabel="…">
                  {confirmLabel}
                </SubmitButton>
              </div>
            </form>
          </dialog>,
          document.body,
        )}
    </>
  );
}
