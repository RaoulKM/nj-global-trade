import { Trash2 } from "lucide-react";
import type { Realisation, RealisationImage } from "@prisma/client";
import { deleteRealisationAction, saveRealisationAction } from "@/actions/admin/content";
import { ActionForm } from "./ActionForm";
import { ConfirmAction } from "./Confirm";
import { Bilingual, FormSection, SelectField, TextField, Toggle } from "./fields";
import { GalleryField } from "./GalleryField";
import { ImageField } from "./ImageField";

export function RealisationForm({ item, services }: { item?: Realisation & { images: RealisationImage[] }; services: { id: string; titleFr: string }[] }) {
  return (
    <ActionForm action={saveRealisationAction} submitLabel={item ? "Enregistrer" : "Créer la réalisation"}>
      {item && <input type="hidden" name="id" value={item.id} />}
      <FormSection title="Présentation" description="Ce que voient les visiteurs sur la carte du projet.">
        <Bilingual name="title" label="Titre" required defaults={{ fr: item?.titleFr, en: item?.titleEn }} />
        <TextField name="location" label="Lieu" required defaultValue={item?.location} placeholder="Douala, Cameroun" />
        <SelectField
          name="serviceId"
          label="Catégorie (pôle)"
          defaultValue={item?.serviceId ?? ""}
          hint="Sert aux filtres et au badge de la carte."
          options={[{ value: "", label: "— Autre —" }, ...services.map((s) => ({ value: s.id, label: s.titleFr }))]}
        />
        <Bilingual name="excerpt" label="Résumé (1 à 2 phrases)" area rows={3} defaults={{ fr: item?.excerptFr, en: item?.excerptEn }} />
      </FormSection>

      <FormSection title="Images">
        <div className="sm:col-span-2">
          <ImageField name="coverImage" label="Image principale" required defaultValue={item?.coverImage} />
        </div>
        <GalleryField name="gallery" defaultValue={item?.images.sort((a, b) => a.order - b.order).map((i) => i.url)} />
      </FormSection>

      <FormSection title="Récit du projet" description="Texte de la page détail : besoin du client, solution, résultat.">
        <Bilingual name="description" label="Description" area rows={8} defaults={{ fr: item?.descriptionFr, en: item?.descriptionEn }} />
      </FormSection>

      <FormSection title="Publication">
        <TextField name="date" label="Date du projet" type="date" defaultValue={item ? item.date.toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)} />
        <TextField name="order" label="Ordre d'affichage" type="number" defaultValue={item?.order ?? 0} hint="Les plus petits nombres apparaissent en premier." />
        <TextField name="slug" label="Adresse de la page" defaultValue={item?.slug} hint="Générée depuis le titre si vide. Ex : machine-chips-douala" className="sm:col-span-2" />
        <Toggle name="featured" label="À la une" hint="Affichée dans le carrousel de l'accueil." defaultChecked={item?.featured ?? true} />
        <Toggle name="published" label="Publiée" hint="Décochez pour la garder en brouillon." defaultChecked={item?.published ?? true} />
      </FormSection>
      {item && (
        <div className="flex justify-start">
          <ConfirmAction
            action={deleteRealisationAction}
            hidden={{ id: item.id }}
            variant="ghost"
            icon={<Trash2 className="size-4" aria-hidden />}
            label="Supprimer cette réalisation"
            title="Supprimer cette réalisation ?"
            text="Le projet et sa galerie disparaîtront du site."
          />
        </div>
      )}
    </ActionForm>
  );
}
