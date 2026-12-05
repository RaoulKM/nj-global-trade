import type { Metadata } from "next";
import { saveProcessAction } from "@/actions/admin/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { Bilingual, FormSection } from "@/components/admin/fields";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Processus" };

export default async function Processus() {
  await requireUser();
  const steps = await prisma.processStep.findMany({ orderBy: { number: "asc" } });
  return (
    <>
      <PageHeader title="Processus" description="Les étapes du parcours client (zigzag de l'accueil et page À propos)." />
      {steps.length === 0 ? (
        <EmptyState title="Aucune étape" text="Lancez le seed de la base pour créer les 7 étapes par défaut." />
      ) : (
        <ActionForm action={saveProcessAction}>
          {steps.map((s) => (
            <FormSection key={s.id} title={`Étape ${String(s.number).padStart(2, "0")}`}>
              <input type="hidden" name="id" value={s.id} />
              <Bilingual name={`title_${s.id}`} label="Titre" required defaults={{ fr: s.titleFr, en: s.titleEn }} />
              <Bilingual name={`description_${s.id}`} label="Description" required area rows={3} defaults={{ fr: s.descriptionFr, en: s.descriptionEn }} />
            </FormSection>
          ))}
        </ActionForm>
      )}
    </>
  );
}
