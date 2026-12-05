import type { Metadata } from "next";
import { updateProfileAction } from "@/actions/admin/users";
import { ActionForm } from "@/components/admin/ActionForm";
import { FormSection, TextField } from "@/components/admin/fields";
import { PasswordChange } from "@/components/admin/PasswordChange";
import { Card, CardHeader, PageHeader } from "@/components/admin/ui";
import { ROLE_LABEL } from "@/lib/admin/labels";
import { requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Mon compte" };

export default async function Account() {
  const me = await requireUser();
  return (
    <>
      <PageHeader title="Mon compte" description={`Rôle : ${ROLE_LABEL[me.role]}`} />
      <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
        <ActionForm action={updateProfileAction}>
          <FormSection title="Profil" description="Votre nom apparaît dans les réponses envoyées aux clients.">
            <TextField name="name" label="Nom complet" required defaultValue={me.name} />
            <TextField name="email" label="Email de connexion" type="email" required defaultValue={me.email} />
          </FormSection>
        </ActionForm>
        <Card>
          <CardHeader title="Mot de passe" />
          <div className="p-5"><PasswordChange /></div>
        </Card>
      </div>
    </>
  );
}
