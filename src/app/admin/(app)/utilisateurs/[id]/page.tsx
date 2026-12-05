import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createUserAction, deleteUserAction, updateUserAction } from "@/actions/admin/users";
import { ActionForm } from "@/components/admin/ActionForm";
import { ConfirmAction } from "@/components/admin/Confirm";
import { FormSection, SelectField, TextField, Toggle } from "@/components/admin/fields";
import { Card, CardHeader, PageHeader, dateFr } from "@/components/admin/ui";
import { ResetLinkButton } from "@/components/admin/UserForms";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Utilisateur" };

const ROLES = [
  { value: "EDITOR", label: "Éditeur — demandes et contenus" },
  { value: "ADMIN", label: "Administrateur — tout, y compris paramètres et utilisateurs" },
];

export default async function EditUser({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser("ADMIN");
  const { id } = await params;
  if (id === "nouveau") {
    return (
      <>
        <PageHeader back={{ href: "/utilisateurs", label: "Utilisateurs" }} title="Inviter un utilisateur" description="La personne reçoit un email pour choisir elle-même son mot de passe (lien valable 48 h)." />
        <ActionForm action={createUserAction} submitLabel="Créer et envoyer l'invitation">
          <FormSection title="Compte">
            <TextField name="name" label="Nom complet" required />
            <TextField name="email" label="Email" type="email" required />
            <SelectField name="role" label="Rôle" defaultValue="EDITOR" options={ROLES} className="sm:col-span-2" />
          </FormSection>
        </ActionForm>
      </>
    );
  }
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u) notFound();
  return (
    <>
      <PageHeader back={{ href: "/utilisateurs", label: "Utilisateurs" }} title={u.name} description={`${u.email} · créé le ${dateFr(u.createdAt, false)}${u.lastLogin ? ` · dernière connexion ${dateFr(u.lastLogin)}` : ""}`} />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <ActionForm action={updateUserAction}>
          <input type="hidden" name="id" value={u.id} />
          <FormSection title="Compte">
            <TextField name="name" label="Nom complet" required defaultValue={u.name} />
            <SelectField name="role" label="Rôle" defaultValue={u.role} options={ROLES} />
            <Toggle name="active" label="Compte actif" hint="Décochez pour bloquer l'accès sans supprimer l'historique." defaultChecked={u.active} className="sm:col-span-2" />
          </FormSection>
        </ActionForm>
        <aside className="space-y-6">
          <Card>
            <CardHeader title="Mot de passe" description="Débloque aussi le compte après trop d'essais." />
            <div className="p-5"><ResetLinkButton id={u.id} /></div>
          </Card>
          {u.id !== me.id && (
            <ConfirmAction action={deleteUserAction} hidden={{ id: u.id }} variant="ghost" icon={<Trash2 className="size-4" aria-hidden />} label="Supprimer ce compte" title={`Supprimer ${u.name} ?`} text="Ses devis suivis resteront, sans responsable. Préférez « Compte actif » décoché si vous hésitez." />
          )}
        </aside>
      </div>
    </>
  );
}
