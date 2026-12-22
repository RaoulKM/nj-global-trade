import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { deleteOfficeAction, saveOfficeAction } from "@/actions/admin/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { ConfirmAction } from "@/components/admin/Confirm";
import { FormSection, SelectField, TextArea, TextField, Toggle } from "@/components/admin/fields";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Bureau" };

const TIMEZONES = [
  ["", "— Aucun —"], ["Asia/Shanghai", "Chine (Pékin, Guangzhou)"], ["Africa/Douala", "Cameroun / Afrique centrale (UTC+1)"],
  ["Africa/Abidjan", "Côte d'Ivoire / Sénégal / Burkina (UTC+0)"], ["Africa/Lagos", "Nigeria / Bénin (UTC+1)"],
  ["Africa/Kinshasa", "RDC Kinshasa (UTC+1)"], ["Europe/Paris", "France (UTC+1/+2)"], ["Asia/Dubai", "Dubaï (UTC+4)"],
] as const;

export default async function EditOffice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> }) {
  await requireUser();
  const { id } = await params;
  const { cree } = await searchParams;
  const o = id === "nouveau" ? null : await prisma.office.findUnique({ where: { id } });
  if (id !== "nouveau" && !o) notFound();
  const osm = o?.latitude != null && o.longitude != null ? `https://www.openstreetmap.org/?mlat=${o.latitude}&mlon=${o.longitude}#map=17/${o.latitude}/${o.longitude}` : null;
  return (
    <>
      <PageHeader back={{ href: "/bureaux", label: "Bureaux" }} title={o ? `${o.city} · ${o.country}` : "Nouveau bureau"} />
      {cree && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Bureau ajouté.</p>}
      <ActionForm action={saveOfficeAction} submitLabel={o ? "Enregistrer" : "Ajouter le bureau"}>
        {o && <input type="hidden" name="id" value={o.id} />}
        <FormSection title="Adresse">
          <TextField name="city" label="Ville" required defaultValue={o?.city} />
          <SelectField name="timezone" label="Fuseau horaire" defaultValue={o?.timezone ?? ""} hint="Pour afficher l'heure locale sur le site." options={TIMEZONES.map(([value, label]) => ({ value, label }))} />
          <TextField name="country" label="Pays · FR" required defaultValue={o?.country} />
          <TextField name="countryEn" label="Pays · EN" required defaultValue={o?.countryEn} />
          <TextArea name="address" label="Adresse complète" required rows={3} defaultValue={o?.address} className="sm:col-span-2" />
          <TextField name="phone" label="Téléphone" type="tel" defaultValue={o?.phone} />
          <TextField name="whatsapp" label="WhatsApp" type="tel" defaultValue={o?.whatsapp} />
        </FormSection>
        <FormSection title="Position sur la carte" description="Dans Google Maps ou OpenStreetMap, clic droit sur le lieu exact → copiez les deux nombres.">
          <TextField name="latitude" label="Latitude" inputMode="decimal" defaultValue={o?.latitude} placeholder="4.0536" />
          <TextField name="longitude" label="Longitude" inputMode="decimal" defaultValue={o?.longitude} placeholder="9.7072" />
          {osm && <a href={osm} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand-700 hover:underline sm:col-span-2">Vérifier la position sur OpenStreetMap <ArrowUpRight className="inline size-4" aria-hidden /></a>}
        </FormSection>
        <FormSection title="Affichage">
          <TextField name="order" label="Ordre" type="number" defaultValue={o?.order ?? 0} />
          <div className="hidden sm:block" />
          <Toggle name="isMain" label="Siège (bureau principal)" hint="Affiché en premier et utilisé dans « Adresse »." defaultChecked={o?.isMain ?? false} />
          <Toggle name="published" label="Visible sur le site" defaultChecked={o?.published ?? true} />
        </FormSection>
        {o && <ConfirmAction action={deleteOfficeAction} hidden={{ id: o.id }} variant="ghost" icon={<Trash2 className="size-4" aria-hidden />} label="Supprimer ce bureau" title="Supprimer ce bureau ?" text="Il disparaîtra du site." />}
      </ActionForm>
    </>
  );
}
