import type { Metadata } from "next";
import { saveSettingsAction } from "@/actions/admin/content";
import { ActionForm } from "@/components/admin/ActionForm";
import { FormSection, TextField } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { Diagnostics } from "@/components/admin/Diagnostics";
import { PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/session";
import { getSettings } from "@/lib/data";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Paramètres" };

export default async function Settings() {
  const user = await requireUser("ADMIN");
  const s = (await prisma.siteSettings.findUnique({ where: { id: "default" } })) ?? (await getSettings());
  return (
    <>
      <PageHeader title="Paramètres" description="Testez les emails et l'envoi d'images, puis réglez les coordonnées, les notifications et les réseaux sociaux." />
      <Diagnostics email={user.email} />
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
