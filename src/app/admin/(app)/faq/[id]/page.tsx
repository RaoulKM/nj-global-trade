import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteFaqAction, saveFaqAction } from "@/actions/admin/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { ConfirmAction } from "@/components/admin/Confirm";
import { Bilingual, FormSection, TextField, Toggle } from "@/components/admin/fields";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Question" };

export default async function EditFaq({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> }) {
  await requireUser();
  const { id } = await params;
  const { cree } = await searchParams;
  const item = id === "nouveau" ? null : await prisma.faq.findUnique({ where: { id } });
  if (id !== "nouveau" && !item) notFound();
  const next = item ? item.order : ((await prisma.faq.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
  return (
    <>
      <PageHeader back={{ href: "/faq", label: "FAQ" }} title={item ? "Modifier la question" : "Nouvelle question"} />
      {cree && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Question ajoutée.</p>}
      <ActionForm action={saveFaqAction} submitLabel={item ? "Enregistrer" : "Ajouter la question"}>
        {item && <input type="hidden" name="id" value={item.id} />}
        <FormSection title="Question et réponse">
          <Bilingual name="question" label="Question" required defaults={{ fr: item?.questionFr, en: item?.questionEn }} />
          <Bilingual name="answer" label="Réponse" required area rows={6} defaults={{ fr: item?.answerFr, en: item?.answerEn }} />
        </FormSection>
        <FormSection title="Publication">
          <TextField name="order" label="Position" type="number" defaultValue={next} hint="1 = en premier. Les 4 premières sont sur l'accueil." />
          <Toggle name="published" label="Visible sur le site" defaultChecked={item?.published ?? true} />
        </FormSection>
        {item && (
          <ConfirmAction action={deleteFaqAction} hidden={{ id: item.id }} variant="ghost" icon={<Trash2 className="size-4" aria-hidden />} label="Supprimer cette question" title="Supprimer cette question ?" text="Elle disparaîtra du site." />
        )}
      </ActionForm>
    </>
  );
}
