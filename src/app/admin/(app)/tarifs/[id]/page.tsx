import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteOfferAction, saveOfferAction } from "@/actions/admin/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { ConfirmAction } from "@/components/admin/Confirm";
import { Bilingual, FormSection, SelectField, TextField, Toggle } from "@/components/admin/fields";
import { ICON_LABELS } from "@/components/admin/ServiceForm";
import { PageHeader } from "@/components/admin/ui";
import { SERVICE_ICONS } from "@/components/ui/ServiceIcon";
import { requireUser } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";
import { activePromo } from "@/lib/promo";
import { HOME_OFFERS_MAX, OFFER_CATEGORIES } from "@/lib/offer-categories";

export const metadata: Metadata = { title: "Formule" };

export default async function EditOffer({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cree?: string }> }) {
  await requireUser();
  const { id } = await params;
  const { cree } = await searchParams;
  const item = id === "nouveau" ? null : await prisma.offer.findUnique({ where: { id } });
  if (id !== "nouveau" && !item) notFound();
  const promo = item ? activePromo(item, "fr") : null;
  const promoStatus = promo
    ? `En ce moment : ${promo.price} au lieu de ${promo.oldPrice}${promo.percent ? ` (−${promo.percent} %)` : ""}${promo.endsAt ? `, jusqu'au ${new Date(promo.endsAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Africa/Douala" })}` : ""}.`
    : item?.promoPriceFr && item.promoEndsAt
      ? `La dernière promotion s'est terminée le ${item.promoEndsAt.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Africa/Douala" })}.`
      : null;
  const next = item ? item.order : ((await prisma.offer.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;

  return (
    <>
      <PageHeader
        back={{ href: "/tarifs", label: "Formules & tarifs" }}
        title={item ? item.titleFr : "Nouvelle formule"}
        description="Ce que le client voit sur la carte de la formule : le nom, le prix, la durée et ce qui est inclus."
      />
      {cree && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Formule ajoutée. Elle est en ligne.</p>}
      <ActionForm action={saveOfferAction} submitLabel={item ? "Enregistrer" : "Ajouter la formule"}>
        {item && <input type="hidden" name="id" value={item.id} />}
        {item && <input type="hidden" name="slug" value={item.slug} />}

        <FormSection title="La formule">
          <Bilingual name="title" label="Nom" required defaults={{ fr: item?.titleFr, en: item?.titleEn }} />
          <Bilingual name="desc" label="Description courte" area rows={2} hint="Une phrase : à qui ça sert, ce que ça apporte." defaults={{ fr: item?.descFr, en: item?.descEn }} />
          <SelectField
            name="icon"
            label="Icône"
            defaultValue={item?.icon ?? "sparkles"}
            options={Object.keys(SERVICE_ICONS).map((k) => ({ value: k, label: ICON_LABELS[k] ?? k }))}
          />
          <SelectField
            name="category"
            label="Rubrique de la page Tarifs"
            defaultValue={item?.category ?? ""}
            hint="La page Tarifs range les formules par rubrique."
            options={[...OFFER_CATEGORIES.map((c) => ({ value: c.key, label: c.titleFr })), { value: "", label: "Autres formules" }]}
          />
        </FormSection>

        <FormSection title="Le prix" description="Écrivez le prix comme il doit s'afficher : « 30 000 FCFA », « 5 à 15 % », « Sur devis »…">
          <Bilingual name="price" label="Prix" required defaults={{ fr: item?.priceFr, en: item?.priceEn }} />
          <Bilingual name="priceNote" label="Précision sous le prix" hint="Ex. « ≈ 50 $ » ou « du montant de la commande »." defaults={{ fr: item?.priceNoteFr, en: item?.priceNoteEn }} />
          <Bilingual name="duration" label="Durée ou délai" hint="Ex. « 30 minutes », « 3 à 5 jours ». Laissez vide si sans objet." defaults={{ fr: item?.durationFr, en: item?.durationEn }} />
        </FormSection>

        <FormSection
          title="Promotion"
          description="Le client voit l'ancien prix barré, le nouveau prix, le pourcentage de remise et ce qu'il économise. Avec une date de fin, un compte à rebours s'affiche."
        >
          {promoStatus && <p className="rounded-xl bg-cinnabar-50 px-3.5 py-2.5 text-sm font-semibold text-cinnabar-700 sm:col-span-2">{promoStatus}</p>}
          <Toggle name="promoOn" label="Promotion active" hint="Décochez pour arrêter la promotion tout de suite." defaultChecked={!!item?.promoPriceFr} className="sm:col-span-2" />
          <Bilingual name="promoPrice" label="Nouveau prix" hint="Ex. « 24 000 FCFA ». L'ancien prix reste celui de la section « Le prix »." defaults={{ fr: item?.promoPriceFr, en: item?.promoPriceEn }} />
          <Bilingual name="promoLabel" label="Nom de l'offre" hint="Ex. « Offre de fin d'année », « Lancement ». Facultatif." defaults={{ fr: item?.promoLabelFr, en: item?.promoLabelEn }} />
          <TextField
            name="promoEndsAt"
            label="Dernier jour de l'offre"
            type="date"
            defaultValue={item?.promoEndsAt ? new Date(item.promoEndsAt.getTime() + 3_600_000).toISOString().slice(0, 10) : ""}
            hint="Facultatif. L'offre s'arrête toute seule à minuit (heure de Douala)."
          />
        </FormSection>

        <FormSection title="Ce qui est inclus" description="Un point par ligne. 5 ou 6 points, c'est l'idéal.">
          <Bilingual name="features" label="Points inclus" area rows={6} defaults={{ fr: item?.featuresFr.join("\n"), en: item?.featuresEn.join("\n") }} />
        </FormSection>

        <FormSection title="Mise en avant">
          <Bilingual name="badge" label="Étiquette" hint="Ex. « Populaire », « Nouveau ». Laissez vide pour ne rien afficher." defaults={{ fr: item?.badgeFr, en: item?.badgeEn }} />
          <Toggle name="highlighted" label="Carte mise en avant (fond noir et or)" defaultChecked={item?.highlighted ?? false} />
          <Toggle
            name="showOnHome"
            label="Afficher sur l'accueil"
            hint={`${HOME_OFFERS_MAX} formules maximum sur l'accueil. Toutes les formules visibles sont sur la page Tarifs.`}
            defaultChecked={item?.showOnHome ?? false}
          />
          <TextField name="order" label="Position" type="number" defaultValue={next} hint="1 = en premier." />
          <Toggle name="published" label="Visible sur le site" defaultChecked={item?.published ?? true} />
        </FormSection>

        {item && (
          <ConfirmAction
            action={deleteOfferAction}
            hidden={{ id: item.id }}
            variant="ghost"
            icon={<Trash2 className="size-4" aria-hidden />}
            label="Supprimer cette formule"
            title="Supprimer cette formule ?"
            text="Elle disparaîtra de la page Tarifs du site."
          />
        )}
      </ActionForm>
    </>
  );
}
