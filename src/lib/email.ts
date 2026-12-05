import "server-only";
import nodemailer from "nodemailer";
import { Resend } from "resend";

type Mail = { to: string | string[]; subject: string; html: string; text: string; replyTo?: string };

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

/** Gabarit commun (sobre, lisible dans tous les clients mail) */
export function emailLayout(title: string, rows: [string, string | null | undefined][], cta?: { label: string; url: string }, intro?: string) {
  const lines = rows.filter(([, v]) => v);
  const html = `<!doctype html><html><body style="margin:0;background:#f4f4f2;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:14px;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td style="background:#0a0a0a;padding:18px 24px;color:#f7ca0f;font-weight:800;letter-spacing:.08em;font-size:13px">NJ GLOBAL TRADE</td></tr>
<tr><td style="padding:24px"><h1 style="margin:0 0 12px;font-size:20px">${esc(title)}</h1>
${intro ? `<p style="margin:0 0 16px;line-height:1.5">${esc(intro)}</p>` : ""}
${lines.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.45">${lines
    .map(([k, v]) => `<tr><td style="padding:6px 0;color:#666;width:34%;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(String(v))}</td></tr>`)
    .join("")}</table>` : ""}
${cta ? `<p style="margin:24px 0 0"><a href="${esc(cta.url)}" style="display:inline-block;background:#f7ca0f;color:#0a0a0a;text-decoration:none;font-weight:800;padding:12px 20px;border-radius:10px">${esc(cta.label)}</a></p>` : ""}
</td></tr></table></td></tr></table></body></html>`;
  const text = [title, intro, ...lines.map(([k, v]) => `${k} : ${v}`), cta ? `${cta.label} : ${cta.url}` : ""].filter(Boolean).join("\n");
  return { html, text };
}

/** URL absolue du dashboard (pour les liens dans les emails) */
export function adminUrl(path = "/") {
  const base = (process.env.ADMIN_URL || "http://admin.localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}
