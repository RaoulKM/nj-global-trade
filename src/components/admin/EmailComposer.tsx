"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import {
  AlignCenter,
  AlignLeft,
  Bold,
  Eye,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Mail,
  PenLine,
  Quote,
  Redo2,
  RemoveFormatting,
  Send,
  Strikethrough,
  Underline,
  Undo2,
  X,
} from "lucide-react";
import { previewEmailAction, sendComposedEmailAction, type ComposeInput } from "@/actions/admin/compose";
import { textToHtml } from "@/lib/admin/rich-text";
import { cn } from "@/lib/utils";
import { buttonCls, inputCls } from "./ui-classes";

export type ComposeTemplate = { key: string; label: string; subject: string; body: string };

type Props = {
  kind: ComposeInput["kind"];
  id: string;
  to: string;
  subject: string;
  /** Texte de départ (si aucun modèle) */
  initialText?: string;
  templates?: ComposeTemplate[];
  clientName: string;
  trigger: React.ReactNode;
  triggerClassName?: string;
};

/**
 * Fenêtre « Nouveau message » : destinataires, objet, modèles, éditeur avec mise en forme,
 * aperçu exact de l'email (logo, polices, signature) et envoi sans quitter le dashboard.
 */
export function EmailComposer({ kind, id, to: defaultTo, subject: defaultSubject, initialText, templates, clientName, trigger, triggerClassName }: Props) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={triggerClassName ?? buttonCls()}>
        {trigger}
      </button>
      {toast && (
        <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {toast}
        </p>
      )}
      {mounted &&
        open &&
        createPortal(
          <ComposerModal
            kind={kind}
            id={id}
            defaultTo={defaultTo}
            defaultSubject={defaultSubject}
            initialText={initialText}
            templates={templates}
            clientName={clientName}
            onClose={() => setOpen(false)}
            onSent={(msg) => {
              setOpen(false);
              setToast(msg);
            }}
          />,
          document.body,
        )}
    </>
  );
}

function ComposerModal({
  kind,
  id,
  defaultTo,
  defaultSubject,
  initialText,
  templates,
  clientName,
  onClose,
  onSent,
}: {
  kind: ComposeInput["kind"];
  id: string;
  defaultTo: string;
  defaultSubject: string;
  initialText?: string;
  templates?: ComposeTemplate[];
  clientName: string;
  onClose: () => void;
  onSent: (msg: string) => void;
}) {
  const router = useRouter();
  const first = templates?.[0];
  const [to, setTo] = useState(defaultTo);
  const [cc, setCc] = useState("");
  const [showCc, setShowCc] = useState(false);
  const [subject, setSubject] = useState(first?.subject ?? defaultSubject);
  const [tpl, setTpl] = useState(first?.key ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();
  const [previewing, startPreview] = useTransition();
  const dialogRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: "noopener", target: "_blank" } },
      }),
      Highlight,
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center"] }),
    ],
    // un paragraphe vide après la salutation : le curseur y est prêt
    content: first ? textToHtml(first.body) : `${textToHtml(initialText ?? "")}<p></p>`,
    editorProps: {
      attributes: {
        class: "nj-editor min-h-[260px] px-5 py-4 outline-none focus:outline-none focus-visible:outline-none",
        "aria-label": "Message",
        "aria-multiline": "true",
        role: "textbox",
      },
    },
    onUpdate: () => setDirty(true),
    onCreate: ({ editor: e }) => {
      if (!first) e.commands.focus("end");
    },
  });

  // Échap pour fermer, focus dans la fenêtre, page derrière bloquée
  const close = () => {
    if (dirty && !window.confirm("Fermer sans envoyer ? Le message sera perdu.")) return;
    onClose();
  };
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLInputElement>("input")?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") send();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const pick = (t: ComposeTemplate) => {
    if (dirty && !window.confirm(`Remplacer votre texte par le modèle « ${t.label} » ?`)) return;
    setTpl(t.key);
    setSubject(t.subject);
    editor?.commands.setContent(textToHtml(t.body));
    setDirty(false);
    setTab("write");
  };

  const input = (): ComposeInput => ({ kind, id, to, cc: showCc ? cc : "", subject, html: editor?.getHTML() ?? "" });

  const showPreview = () => {
    setTab("preview");
    startPreview(async () => setPreview(await previewEmailAction(input())));
  };

  function send() {
    if (pending) return;
    setError(null);
    start(async () => {
      const res = await sendComposedEmailAction(input()).catch((e: unknown) => ({ ok: false, message: e instanceof Error ? e.message : "Erreur inattendue" }));
      if (!res.ok) {
        setError(res.message);
        return;
      }
      onSent(res.message);
      router.refresh();
    });
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" aria-label="Fermer" className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={close} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="composer-title"
        className="relative flex max-h-[100dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[26px] bg-[#fffdf8] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.45)] sm:max-h-[92vh] sm:rounded-[26px]"
      >
        {/* En-tête */}
        <div className="flex items-center justify-between gap-3 border-b border-[#ebe5d8] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-800">
              <Mail className="size-5" aria-hidden />
            </span>
            <div>
              <h2 id="composer-title" className="text-[18px] font-extrabold tracking-[-0.01em] text-ink">
                Écrire à {clientName}
              </h2>
              <p className="text-[13px] text-ink/65">Le logo, la signature et le pied de page sont ajoutés automatiquement.</p>
            </div>
          </div>
          <button type="button" onClick={close} className="flex size-10 items-center justify-center rounded-full text-ink/70 hover:bg-[#f3eee3] hover:text-ink" aria-label="Fermer la fenêtre">
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {/* Destinataires et objet */}
          <div className="space-y-2.5 px-5 pt-4">
            <Line label="À">
              <input value={to} onChange={(e) => setTo(e.target.value)} type="text" inputMode="email" autoComplete="off" className={cn(inputCls, "border-0 bg-transparent px-0 shadow-none focus:ring-0")} />
              {!showCc && (
                <button type="button" onClick={() => setShowCc(true)} className="shrink-0 rounded-lg px-2 py-1 text-[13px] font-bold text-ink/65 hover:bg-[#f3eee3] hover:text-ink">
                  Cc
                </button>
              )}
            </Line>
            {showCc && (
              <Line label="Cc">
                <input value={cc} onChange={(e) => setCc(e.target.value)} type="text" inputMode="email" placeholder="collegue@exemple.com, …" autoComplete="off" className={cn(inputCls, "border-0 bg-transparent px-0 shadow-none focus:ring-0")} />
              </Line>
            )}
            <Line label="Objet">
              <input value={subject} onChange={(e) => setSubject(e.target.value)} className={cn(inputCls, "border-0 bg-transparent px-0 font-bold shadow-none focus:ring-0")} />
            </Line>
          </div>

          {/* Modèles */}
          {templates && templates.length > 0 && (
            <div className="px-5 pt-4">
              <p className="mb-2 text-[13px] font-semibold text-ink/65">Partir d&apos;un modèle</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Modèles">
                {templates.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => pick(t)}
                    aria-pressed={tpl === t.key}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-[13px] font-bold transition",
                      tpl === t.key ? "border-ink bg-ink text-white" : "border-[#e3dccb] bg-white text-ink/75 hover:border-ink/40",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Onglets Écrire / Aperçu */}
          <div className="mt-4 flex gap-1 px-5" role="tablist" aria-label="Mode">
            <Tab active={tab === "write"} onClick={() => setTab("write")} icon={<PenLine className="size-4" aria-hidden />}>
              Écrire
            </Tab>
            <Tab active={tab === "preview"} onClick={showPreview} icon={<Eye className="size-4" aria-hidden />}>
              Aperçu de l&apos;email
            </Tab>
          </div>

          <div className="px-5 pb-5">
            <div className="overflow-hidden rounded-2xl border border-[#e3dccb] bg-white transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15">
              {tab === "write" ? (
                <>
                  {editor && <Toolbar editor={editor} />}
                  <EditorContent editor={editor} />
                </>
              ) : previewing || !preview ? (
                <p className="flex min-h-[320px] items-center justify-center gap-2 text-sm text-ink/65">
                  <Loader2 className="size-4 animate-spin" aria-hidden /> Préparation de l&apos;aperçu…
                </p>
              ) : (
                <iframe title="Aperçu de l'email" srcDoc={preview} sandbox="" className="h-[60vh] min-h-[420px] w-full bg-[#f7f3ea]" />
              )}
            </div>
            <p className="mt-2 text-[12px] text-ink/65">Astuce : Ctrl + Entrée pour envoyer. Remplacez les « … » par vos montants et délais.</p>
          </div>
        </div>

        {/* Pied */}
        <div className="border-t border-[#ebe5d8] bg-white/70 px-5 py-3.5">
          {error && (
            <p role="alert" className="mb-3 rounded-xl bg-cinnabar-50 px-3.5 py-2.5 text-sm font-semibold text-cinnabar-700">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button type="button" onClick={close} className={buttonCls("ghost")}>
              Annuler
            </button>
            <button type="button" onClick={send} disabled={pending} className={buttonCls()}>
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
              {pending ? "Envoi…" : "Envoyer"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-3 border-b border-[#ebe5d8] pb-1">
      <span className="w-12 shrink-0 text-[13px] font-semibold text-ink/65">{label}</span>
      {children}
    </label>
  );
}

function Tab({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "-mb-px inline-flex items-center gap-1.5 rounded-t-xl border border-b-0 px-3.5 py-2 text-[13px] font-bold transition",
        active ? "border-[#e3dccb] bg-white text-ink" : "border-transparent text-ink/65 hover:text-ink",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

/* ------------------------------ Barre d'outils ------------------------------ */

function Toolbar({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      highlight: e.isActive("highlight"),
      link: e.isActive("link"),
      center: e.isActive({ textAlign: "center" }),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const [linkOpen, setLinkOpen] = useState(false);
  const [url, setUrl] = useState("");
  const c = () => editor.chain().focus();

  const openLink = () => {
    setUrl((editor.getAttributes("link").href as string | undefined) ?? "https://");
    setLinkOpen(true);
  };
  const applyLink = () => {
    const v = url.trim();
    if (!v || v === "https://") c().extendMarkRange("link").unsetLink().run();
    else c().extendMarkRange("link").setLink({ href: /^(https?:|mailto:|tel:)/i.test(v) ? v : `https://${v}` }).run();
    setLinkOpen(false);
  };

  return (
    <div className="border-b border-[#ebe5d8] bg-[#faf6ec]">
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5" role="toolbar" aria-label="Mise en forme">
        <Tool label="Gras (Ctrl+B)" active={s.bold} onClick={() => c().toggleBold().run()}><Bold /></Tool>
        <Tool label="Italique (Ctrl+I)" active={s.italic} onClick={() => c().toggleItalic().run()}><Italic /></Tool>
        <Tool label="Souligné (Ctrl+U)" active={s.underline} onClick={() => c().toggleUnderline().run()}><Underline /></Tool>
        <Tool label="Barré" active={s.strike} onClick={() => c().toggleStrike().run()}><Strikethrough /></Tool>
        <Tool label="Surligner" active={s.highlight} onClick={() => c().toggleHighlight().run()}><Highlighter /></Tool>
        <Sep />
        <Tool label="Titre" active={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}><Heading2 /></Tool>
        <Tool label="Sous-titre" active={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}><Heading3 /></Tool>
        <Tool label="Liste à puces" active={s.bullet} onClick={() => c().toggleBulletList().run()}><List /></Tool>
        <Tool label="Liste numérotée" active={s.ordered} onClick={() => c().toggleOrderedList().run()}><ListOrdered /></Tool>
        <Tool label="Encadré (citation)" active={s.quote} onClick={() => c().toggleBlockquote().run()}><Quote /></Tool>
        <Sep />
        <Tool label="Aligner à gauche" active={!s.center} onClick={() => c().setTextAlign("left").run()}><AlignLeft /></Tool>
        <Tool label="Centrer" active={s.center} onClick={() => c().setTextAlign("center").run()}><AlignCenter /></Tool>
        <Tool label="Lien" active={s.link || linkOpen} onClick={openLink}><Link2 /></Tool>
        <Tool label="Effacer la mise en forme" onClick={() => c().unsetAllMarks().clearNodes().run()}><RemoveFormatting /></Tool>
        <Sep />
        <Tool label="Annuler (Ctrl+Z)" disabled={!s.canUndo} onClick={() => c().undo().run()}><Undo2 /></Tool>
        <Tool label="Rétablir (Ctrl+Y)" disabled={!s.canRedo} onClick={() => c().redo().run()}><Redo2 /></Tool>
      </div>
      {linkOpen && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[#ebe5d8] px-3 py-2">
          <label htmlFor="composer-link" className="text-[13px] font-semibold text-ink/70">Adresse du lien</label>
          <input
            id="composer-link"
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") {
                e.stopPropagation();
                setLinkOpen(false);
              }
            }}
            className={cn(inputCls, "min-h-9 flex-1 py-1.5")}
            placeholder="https://…"
          />
          <button type="button" onClick={applyLink} className={buttonCls("primary", "sm")}>Appliquer</button>
          {s.link && (
            <button type="button" onClick={() => { c().extendMarkRange("link").unsetLink().run(); setLinkOpen(false); }} className={buttonCls("ghost", "sm")}>
              Retirer
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Tool({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active ?? undefined}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // garde la sélection dans l'éditeur
      onClick={onClick}
      className={cn(
        "flex size-9 items-center justify-center rounded-lg text-ink/70 transition [&>svg]:size-[18px]",
        active ? "bg-ink text-white" : "hover:bg-white hover:text-ink",
        disabled && "pointer-events-none opacity-35",
      )}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-6 w-px bg-[#e3dccb]" aria-hidden />;
