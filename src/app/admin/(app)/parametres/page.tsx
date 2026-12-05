import type { Metadata } from "next";
import { saveSettingsAction } from "@/actions/admin/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { FormSection, TextField } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { getSettings } from "@/lib/data";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Paramètres" };

export default async function Settings() {
  await requireUser("ADMIN");
  const s = (await prisma.siteSettings.findUnique({ where: { id: "default" } })) ?? (await getSettings());
  const emailOn = Boolean(process.env.RESEND_API_KEY);
  const uploadOn = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
  return (
    <>
      <PageHeader title="Paramètres" description="Coordonnées affichées partout sur le site, réseaux sociaux et notifications." />
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <p className={`rounded-xl px-4 py-3 text-sm font-semibold ${emailOn ? "bg-emerald-50 text-emerald-800" : "bg-brand-100 text-brand-800"}`}>
          {emailOn ? "✓ Emails actifs (Resend) : notifications et réponses partent réellement." : "⚠ Emails en mode test : ajoutez RESEND_API_KEY et MAIL_FROM sur Vercel pour envoyer réellement."}
        </p>
        <p className={`rounded-xl px-4 py-3 text-sm font-semibold ${uploadOn ? "bg-emerald-50 text-emerald-800" : "bg-brand-100 text-brand-800"}`}>
          {uploadOn ? "✓ Envoi d'images actif (Cloudinary)." : "⚠ Envoi d'images désactivé : ajoutez les clés CLOUDINARY_* sur Vercel (sinon, images par adresse)."}
        </p>
      </div>
      <ActionForm action={saveSettingsAction}>
        <FormSection title="Coordonnées" description="Affichées dans l'en-tête, le pied de page, la page Contact et les données Google.">
          <TextField name="siteName" label="Nom de l'entreprise" required defaultValue={s.siteName} />
          <TextField name="email" label="Email de contact" type="email" required defaultValue={s.email} />
          <TextField name="phone" label="Téléphone affiché" required defaultValue={s.phone} placeholder="+86 157 5140 9020" />
          <TextField name="whatsapp" label="Numéro WhatsApp" required inputMode="numeric" defaultValue={s.whatsapp} hint="Chiffres uniquement, indicatif compris : 8615751409020" />
          <TextField name="hoursFr" label="Horaires · FR" required defaultValue={s.hoursFr} />
          <TextField name="hoursEn" label="Horaires · EN" required defaultValue={s.hoursEn} />
        </FormSection>
        <FormSection title="Notifications" description="Reçoit un email à chaque nouvelle demande de devis et chaque message.">
          <TextField name="notifyEmail" label="Email des notifications" type="email" required defaultValue={s.notifyEmail} className="sm:col-span-2" />
        </FormSection>
        <FormSection title="Réseaux sociaux" description="Laissez vide ceux que vous n'utilisez pas : ils ne s'affichent pas.">
          <TextField name="facebook" label="Facebook" type="url" defaultValue={s.facebook} placeholder="https://facebook.com/…" />
          <TextField name="instagram" label="Instagram" type="url" defaultValue={s.instagram} placeholder="https://instagram.com/…" />
          <TextField name="linkedin" label="LinkedIn" type="url" defaultValue={s.linkedin} placeholder="https://linkedin.com/company/…" />
          <TextField name="tiktok" label="TikTok" type="url" defaultValue={s.tiktok} placeholder="https://tiktok.com/@…" />
          <TextField name="youtube" label="YouTube" type="url" defaultValue={s.youtube} placeholder="https://youtube.com/@…" />
          <TextField name="wechat" label="Identifiant WeChat" defaultValue={s.wechat} />
          <div className="sm:col-span-2"><ImageField name="wechatQr" label="QR code WeChat (facultatif)" defaultValue={s.wechatQr} hint="Capture du QR code de votre profil WeChat." /></div>
        </FormSection>
      </ActionForm>
    </>
  );
}
