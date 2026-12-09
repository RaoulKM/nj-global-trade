import { Trash2 } from "lucide-react";
import type { Service } from "@prisma/client";
import { deleteServiceAction, saveServiceAction } from "@/actions/admin/content";
import { SERVICE_ICONS } from "@/components/ui/ServiceIcon";
import { SERVICE_STATUS } from "@/lib/admin/labels";
import { ActionForm } from "./ActionForm";
import { ConfirmAction } from "./Confirm";
import { Bilingual, FormSection, SelectField, TextField, Toggle } from "./fields";
import { ImageField } from "./ImageField";

export const ICON_LABELS: Record<string, string> = {
  "search-check": "Loupe (sourcing)", ship: "Navire", truck: "Camion", lightbulb: "Ampoule (conseil)",
  "shopping-bag": "Sac (e-commerce)", cpu: "Puce (solutions)", package: "Colis", boxes: "Cartons", globe: "Globe",
  "messages-square": "Bulles (conseil)", "shield-check": "Bouclier (audit)", search: "Loupe", plane: "Avion (voyage)", crown: "Couronne (premium)", sparkles: "Étincelles",
  factory: "Usine (équipement)", stamp: "Tampon (visa)", building: "Immeuble (société en Chine)", landmark: "Monument (Hong Kong)",
  compass: "Boussole (accompagnement)", "shopping-cart": "Chariot (achat)",
};

export function ServiceForm({ item, canDelete }: { item?: Service; canDelete: boolean }) {
  return (
    <ActionForm action={saveServiceAction} submitLabel={item ? "Enregistrer" : "Créer le service"}>
      {item && <input type="hidden" name="id" value={item.id} />}
      <FormSection title="Carte du service" description="Affichée sur l'accueil et la page Services.">
        <Bilingual name="title" label="Titre" required defaults={{ fr: item?.titleFr, en: item?.titleEn }} />
        <Bilingual name="short" label="Phrase courte" required area rows={2} defaults={{ fr: item?.shortFr, en: item?.shortEn }} />
        <SelectField name="icon" label="Icône" defaultValue={item?.icon ?? "package"} options={Object.keys(SERVICE_ICONS).map((k) => ({ value: k, label: ICON_LABELS[k] ?? k }))} />
        <SelectField name="status" label="État" defaultValue={item?.status ?? "ACTIVE"} hint="Affiche un badge « En développement » ou « À venir »." options={Object.entries(SERVICE_STATUS).map(([value, v]) => ({ value, label: v.label }))} />
      </FormSection>
      <FormSection title="Page détail" description="Texte en Markdown : ## Titre, **gras**, - liste.">
        <div className="sm:col-span-2"><ImageField name="image" label="Image de la page" defaultValue={item?.image} /></div>
        <Bilingual name="content" label="Contenu" area rows={14} defaults={{ fr: item?.contentFr, en: item?.contentEn }} />
      </FormSection>
      <FormSection title="Publication">
        <TextField name="order" label="Ordre d'affichage" type="number" defaultValue={item?.order ?? 0} />
        <TextField name="slug" label="Adresse de la page" defaultValue={item?.slug} hint="Ex : sourcing → /services/sourcing" />
        <Toggle name="hasPage" label="Page détail active" hint="Sinon, la carte n'a pas de lien." defaultChecked={item?.hasPage ?? true} />
        <Toggle name="published" label="Visible sur le site" defaultChecked={item?.published ?? true} />
      </FormSection>
      {item && canDelete && (
        <ConfirmAction
          action={deleteServiceAction}
          hidden={{ id: item.id }}
          variant="ghost"
          icon={<Trash2 className="size-4" aria-hidden />}
          label="Supprimer ce service"
          title="Supprimer ce service ?"
          text="Les réalisations et devis liés seront conservés, sans catégorie. Préférez « Visible sur le site » décoché si vous hésitez."
        />
      )}
    </ActionForm>
  );
}
