import "server-only";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { DISPLAY_FONT, EMAIL_FONT } from "@/lib/email-html";
import { htmlToText } from "@/lib/admin/rich-text";

type Mail = { to: string | string[]; cc?: string | string[]; subject: string; html: string; text: string; replyTo?: string };

/**
 * Deux façons d'envoyer, choisies selon les variables présentes :
 *  1. SMTP (ex. Gmail + mot de passe d'application) : SMTP_USER + SMTP_PASS — aucun domaine nécessaire
 *  2. Resend : RESEND_API_KEY + MAIL_FROM sur un domaine vérifié chez Resend
 * Sans rien (développement), le contenu est affiché dans la console.
 * Ne lève jamais d'erreur : un email qui échoue ne doit pas bloquer l'action de l'utilisateur.
 */
const SENDER_NAME = "NJ Global Trade";

export type MailProvider = "smtp" | "resend" | "none";
export function mailProvider(): MailProvider {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) return "smtp";
  if (process.env.RESEND_API_KEY) return "resend";
  return "none";
}

/** Adresse d'expédition réellement utilisée */
export function mailFrom() {
  if (mailProvider() === "smtp") {
    // Gmail réécrit toute autre adresse : on expédie depuis le compte lui-même
    const user = process.env.SMTP_USER!;
    const configured = process.env.MAIL_FROM;
    const addr = configured?.match(/<([^>]+)>/)?.[1] ?? configured;
    return configured && addr?.toLowerCase() === user.toLowerCase() ? configured : `${SENDER_NAME} <${user}>`;
  }
  return process.env.MAIL_FROM || `${SENDER_NAME} <onboarding@resend.dev>`;
}

let smtp: nodemailer.Transporter | null = null;
export function smtpTransport() {
  if (!smtp) {
    const host = process.env.SMTP_HOST || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT || 465);
    smtp = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS?.replace(/\s+/g, "") },
    });
  }
  return smtp;
}

export async function sendEmail(mail: Mail): Promise<boolean> {
  return (await sendEmailDetailed(mail)).ok;
}

/** Même envoi, avec le motif d'échec (utilisé par le test de la page Paramètres) */
export async function sendEmailDetailed(mail: Mail): Promise<{ ok: boolean; error?: string; id?: string }> {
  const provider = mailProvider();
  if (provider === "none") {
    console.info(`[email] (non envoyé : aucun service d'email configuré)\nÀ : ${mail.to}\nObjet : ${mail.subject}\n${mail.text}`);
    return { ok: false, error: "Aucun service d'email configuré" };
  }
  try {
    if (provider === "smtp") {
      const info = await smtpTransport().sendMail({ from: mailFrom(), ...mail });
      return { ok: true, id: info.messageId };
    }
    const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: mailFrom(), ...mail });
    if (error) throw new Error(`${error.name ?? "erreur"} : ${error.message}`);
    return { ok: true, id: data?.id };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(`[email] échec d'envoi (${provider}) :`, msg);
    return { ok: false, error: msg };
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://njglobaltrade.vercel.app").replace(/\/$/, "");

export type EmailContent = {
  /** Petit texte au-dessus du titre (ex : « Demande de devis · NJ-2026-0042 ») */
  eyebrow?: string;
  /** Grand titre, police d'affichage de la marque */
  title?: string;
  /** Paragraphe d'introduction (texte brut) */
  intro?: string;
  /** Contenu riche déjà nettoyé (éditeur du dashboard) */
  bodyHtml?: string;
  /** Tableau d'informations (libellé → valeur) */
  rows?: [string, string | null | undefined][];
  cta?: { label: string; url: string };
  /** Signature (emails écrits par l'équipe) */
  signature?: { name: string; role?: string };
  /** Message d'origine cité sous la réponse */
  quoted?: { label: string; text: string };
  /** Texte d'aperçu dans la boîte de réception */
  preheader?: string;
  locale?: string;
};

type Contact = { siteName: string; email: string; whatsapp: string; phone: string };
async function contact(): Promise<Contact> {
  const s = await prisma.siteSettings
    .findUnique({ where: { id: "default" }, select: { siteName: true, email: true, whatsapp: true, phone: true } })
    .catch(() => null);
  return { siteName: s?.siteName || "NJ Global Trade", email: s?.email || "", whatsapp: s?.whatsapp || "", phone: s?.phone || "" };
}

/**
 * Gabarit des emails, aux couleurs du dashboard :
 * fond crème, carte blanche arrondie, logo, titres en Big Shoulders, texte en Manrope, bouton or,
 * pied de page noir. Tableaux + styles en ligne pour Gmail, Outlook et Apple Mail.
 */
export async function renderEmail(c: EmailContent): Promise<{ html: string; text: string }> {
  const en = c.locale === "en";
  const k = await contact();
  const rows = (c.rows ?? []).filter(([, v]) => v);
  const wa = k.whatsapp.replace(/\D/g, "");
  const year = new Date().getFullYear();
  const font = `font-family:${EMAIL_FONT}`;

  const html = `<!doctype html>
<html lang="${en ? "en" : "fr"}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<title>${esc(c.title ?? k.siteName)}</title>
<link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800&family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
  body{margin:0;padding:0;background:#f7f3ea;-webkit-text-size-adjust:100%}
  img{border:0;line-height:100%;outline:none;text-decoration:none}
  a{color:#8a6a00}
  @media (max-width:620px){
    .nj-pad{padding-left:22px!important;padding-right:22px!important}
    .nj-title{font-size:32px!important}
    .nj-hide{display:none!important}
  }
</style>
</head>
<body style="margin:0;padding:0;background:#f7f3ea">
${c.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(c.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f7f3ea">
<tr><td align="center" style="padding:28px 12px 36px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">

  <!-- En-tête : logo -->
  <tr><td style="padding:0 6px 18px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td align="left"><a href="${SITE}" style="text-decoration:none"><img src="${SITE}/images/logo-email.png" width="137" height="64" alt="${esc(k.siteName)}" style="display:block;width:137px;height:64px"></a></td>
      <td align="right" class="nj-hide" style="${font};font-size:12px;font-weight:700;color:#8a8170">${en ? "Your sourcing partner in China" : "Votre partenaire sourcing en Chine"}</td>
    </tr></table>
  </td></tr>

  <!-- Carte -->
  <tr><td style="background:#ffffff;border:1px solid #ebe5d8;border-radius:22px;overflow:hidden">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><td style="height:6px;line-height:6px;font-size:0;background:#f7ca0f;border-radius:22px 22px 0 0">&nbsp;</td></tr>
      <tr><td class="nj-pad" style="padding:32px 38px 34px">
        ${c.eyebrow ? `<p style="margin:0 0 10px;${font};font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#8a6a00">${esc(c.eyebrow)}</p>` : ""}
        ${c.title ? `<h1 class="nj-title" style="margin:0 0 16px;font-family:${DISPLAY_FONT};font-size:38px;line-height:1;font-weight:800;text-transform:uppercase;letter-spacing:.005em;color:#0a0a0a">${esc(c.title)}</h1>` : ""}
        ${c.intro ? `<p style="margin:0 0 20px;${font};font-size:16px;line-height:1.65;color:#3d3a33">${esc(c.intro)}</p>` : ""}
        ${c.bodyHtml ?? ""}
        ${
          rows.length
            ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 4px;background:#faf6ec;border-radius:16px">
          ${rows
            .map(
              ([label, value], i) => `<tr><td style="padding:${i ? "0" : "16px"} 18px ${i === rows.length - 1 ? "16px" : "12px"}">
              <p style="margin:0;${font};font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#8a8170">${esc(label)}</p>
              <p style="margin:3px 0 0;${font};font-size:15px;line-height:1.5;font-weight:600;color:#0a0a0a;white-space:pre-wrap">${esc(String(value))}</p>
            </td></tr>`,
            )
            .join("")}
        </table>`
            : ""
        }
        ${
          c.cta
            ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 0"><tr>
          <td style="background:#f7ca0f;border-radius:12px"><a href="${esc(c.cta.url)}" target="_blank" style="display:inline-block;padding:14px 24px;${font};font-size:15px;font-weight:800;color:#0a0a0a;text-decoration:none">${esc(c.cta.label)} &rarr;</a></td>
        </tr></table>`
            : ""
        }
        ${
          c.signature
            ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0"><tr>
          <td style="border-left:4px solid #f7ca0f;padding:2px 0 2px 14px">
            <p style="margin:0;${font};font-size:15px;font-weight:800;color:#0a0a0a">${esc(c.signature.name)}</p>
            <p style="margin:2px 0 0;${font};font-size:13px;color:#6b6458">${esc(c.signature.role ?? (en ? "NJ Global Trade advisor" : "Conseiller NJ Global Trade"))}</p>
          </td></tr></table>`
            : ""
        }
        ${
          c.quoted
            ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 0;border-top:1px solid #ebe5d8"><tr><td style="padding:16px 0 0">
          <p style="margin:0 0 6px;${font};font-size:12px;font-weight:700;color:#8a8170">${esc(c.quoted.label)}</p>
          <p style="margin:0;${font};font-size:14px;line-height:1.55;color:#6b6458;white-space:pre-wrap">${esc(c.quoted.text)}</p>
        </td></tr></table>`
            : ""
        }
      </td></tr>
    </table>
  </td></tr>

  <!-- Pied de page -->
  <tr><td style="padding-top:16px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0a0a0a;border-radius:22px">
      <tr><td class="nj-pad" style="padding:24px 30px">
        <img src="${SITE}/images/logo-email-light.png" width="96" height="45" alt="" style="display:block;width:96px;height:45px">
        <p style="margin:14px 0 0;${font};font-size:13px;line-height:1.7;color:#cfc9bb">
          ${k.email ? `<a href="mailto:${esc(k.email)}" style="color:#f7ca0f;text-decoration:none;font-weight:700">${esc(k.email)}</a>` : ""}
          ${wa ? `${k.email ? " &nbsp;·&nbsp; " : ""}<a href="https://wa.me/${wa}" style="color:#f7ca0f;text-decoration:none;font-weight:700">WhatsApp ${esc(k.phone || `+${wa}`)}</a>` : ""}
          <br><a href="${SITE}" style="color:#cfc9bb;text-decoration:underline">${SITE.replace(/^https?:\/\//, "")}</a>
        </p>
        <p style="margin:12px 0 0;${font};font-size:11px;color:#8a8170">© ${year} ${esc(k.siteName)} · ${en ? "Sourcing in China, delivered worldwide" : "Sourcing en Chine, livraison dans le monde entier"}</p>
      </td></tr>
    </table>
  </td></tr>

</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;

  const text = [
    c.eyebrow,
    c.title,
    c.intro,
    c.bodyHtml ? htmlToText(c.bodyHtml) : "",
    ...rows.map(([label, v]) => `${label} : ${v}`),
    c.cta ? `${c.cta.label} : ${c.cta.url}` : "",
    c.signature ? `— ${c.signature.name}${c.signature.role ? `, ${c.signature.role}` : ""}` : "",
    c.quoted ? `\n${c.quoted.label}\n> ${c.quoted.text.split("\n").join("\n> ")}` : "",
    `\n${k.siteName} · ${[k.email, wa && `WhatsApp +${wa}`, SITE].filter(Boolean).join(" · ")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return { html, text };
}

/** Raccourci historique : titre, tableau d'infos, bouton, introduction */
export function emailLayout(
  title: string,
  rows: [string, string | null | undefined][],
  cta?: { label: string; url: string },
  intro?: string,
  extra?: Omit<EmailContent, "title" | "rows" | "cta" | "intro">,
) {
  return renderEmail({ title, rows, cta, intro, preheader: intro ?? title, ...extra });
}

/** URL absolue du dashboard (pour les liens dans les emails) */
export function adminUrl(path = "/") {
  const base = (process.env.ADMIN_URL || "http://admin.localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}
