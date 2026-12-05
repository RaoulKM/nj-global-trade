import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteZoneAction, saveZoneAction } from "@/actions/admin/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { ConfirmAction } from "@/components/admin/Confirm";
import { FormSection, SelectField, TextField, Toggle } from "@/components/admin/fields";
import { FLAG_CODES } from "@/components/ui/Flag";
import { countryName } from "@/lib/countries";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Zone de livraison" };

export default async function EditZone({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> }) {
  await requireUser();
  const { id } = await params;
  const { cree } = await searchParams;
  const z = id === "nouveau" ? null : await prisma.deliveryZone.findUnique({ where: { id } });
  if (id !== "nouveau" && !z) notFound();
  return (
    <>
      <PageHeader back={{ href: "/zones", label: "Zones de livraison" }} title={z ? z.countryFr : "Nouvelle zone"} />
      {cree && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Zone ajoutée : elle apparaît maintenant sur le globe.</p>}
      <ActionForm action={saveZoneAction} submitLabel={z ? "Enregistrer" : "Ajouter la zone"}>
        {z && <input type="hidden" name="id" value={z.id} />}
        <FormSection title="Pays desservi">
          <TextField name="countryFr" label="Pays · FR" required defaultValue={z?.countryFr} placeholder="Gabon" />
          <TextField name="countryEn" label="Pays · EN" required defaultValue={z?.countryEn} placeholder="Gabon" />
          <SelectField
            name="code"
            label="Drapeau"
            defaultValue={z?.code ?? ""}
            hint="Affiché sous le globe, à la place du nom du pays."
            options={[{ value: "", label: "— Pas de drapeau (le nom s'affiche) —" }, ...[...FLAG_CODES].map((c) => ({ value: c, label: countryName(c, "fr") })).sort((a, b) => a.label.localeCompare(b.label, "fr"))]}
          />
          <TextField name="city" label="Ville de référence" defaultValue={z?.city} placeholder="Libreville" hint="Facultatif. Le nom affiché sur le globe est le pays (la ville pour le point de départ)." className="sm:col-span-2" />
        </FormSection>
        <FormSection title="Position" description="Coordonnées de la ville (Google Maps → clic droit sur la ville → copier les deux nombres).">
          <TextField name="latitude" label="Latitude" required inputMode="decimal" defaultValue={z?.latitude} placeholder="0.4162" />
          <TextField name="longitude" label="Longitude" required inputMode="decimal" defaultValue={z?.longitude} placeholder="9.4673" />
        </FormSection>
        <FormSection title="Affichage">
          <TextField name="order" label="Ordre" type="number" defaultValue={z?.order ?? 0} />
          <div className="hidden sm:block" />
          <Toggle name="isHub" label="Point de départ des routes" hint="Un seul possible (ex : Guangzhou)." defaultChecked={z?.isHub ?? false} />
          <Toggle name="published" label="Visible sur le globe" defaultChecked={z?.published ?? true} />
        </FormSection>
        {z && <ConfirmAction action={deleteZoneAction} hidden={{ id: z.id }} variant="ghost" icon={<Trash2 className="size-4" aria-hidden />} label="Supprimer cette zone" title="Supprimer cette zone ?" text="La route correspondante disparaîtra du globe." />}
      </ActionForm>
    </>
  );
}
