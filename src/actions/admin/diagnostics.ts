"use server";

import { createHash } from "node:crypto";
import { Resend } from "resend";
import { requireUser } from "@/lib/admin/session";
import { emailLayout, mailFrom, mailProvider, sendEmailDetailed, smtpTransport } from "@/lib/email";
import { prisma } from "@/lib/prisma";

/**
 * Tests de configuration lancés depuis Paramètres : ils vérifient les vraies clés
 * de l'environnement où tourne le site (Vercel en production), sans jamais les afficher.
 */
export type Check = { label: string; status: "ok" | "warn" | "fail"; detail?: string };
export type CheckResult = { checks: Check[]; at: string };

const mask = (v: string) => (v.length <= 8 ? "••••" : `${v.slice(0, 4)}…${v.slice(-3)}`);
const result = (checks: Check[]): CheckResult => ({ checks, at: new Date().toISOString() });

/* ------------------------------- Emails ------------------------------- */

const FREE_MAIL = /^(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|aol|proton|protonmail|gmx|orange|free)\./i;

export async function testEmailAction(to?: string): Promise<CheckResult> {
  const user = await requireUser("ADMIN");
  const checks: Check[] = [];
  const provider = mailProvider();
  const from = mailFrom();
  const fromAddr = from.match(/<([^>]+)>/)?.[1] ?? from;
  const fromDomain = fromAddr.split("@")[1]?.toLowerCase() ?? "";

  if (provider === "none") {
    checks.push({
      label: "Service d'email",
      status: "fail",
      detail: "Aucun configuré. Sans domaine : ajoutez SMTP_USER (votre Gmail) et SMTP_PASS (mot de passe d'application) sur Vercel. Avec un domaine : RESEND_API_KEY et MAIL_FROM.",
    });
    return result(checks);
  }

  if (provider === "smtp") {
    const host = process.env.SMTP_HOST || "smtp.gmail.com";
    checks.push({ label: "Service d'email", status: "ok", detail: `SMTP ${host} avec le compte ${process.env.SMTP_USER}` });
    checks.push({ label: "Expéditeur", status: "ok", detail: from });
    try {
      await smtpTransport().verify();
      checks.push({ label: "Connexion au serveur d'envoi", status: "ok", detail: "Identifiant et mot de passe acceptés" });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      checks.push({
        label: "Connexion au serveur d'envoi",
        status: "fail",
        detail: /535|Username and Password not accepted|BadCredentials|Invalid login/i.test(msg)
          ? "Gmail refuse la connexion. SMTP_PASS doit être un « mot de passe d'application » (16 lettres) créé sur myaccount.google.com → Sécurité → Validation en 2 étapes → Mots de passe des applications. Le mot de passe normal du compte ne marche pas."
          : `Échec : ${msg}`,
      });
      return result(checks);
    }
  } else {
    const key = process.env.RESEND_API_KEY!;
    checks.push({ label: "Service d'email", status: "ok", detail: `Resend (clé ${mask(key)})` });
    if (FREE_MAIL.test(fromDomain)) {
      checks.push({
        label: `Expéditeur ${fromAddr}`,
        status: "fail",
        detail: `Resend ne peut pas envoyer depuis une adresse ${fromDomain} (ce domaine ne vous appartient pas). Sans domaine à vous, utilisez Gmail : ajoutez SMTP_USER et SMTP_PASS sur Vercel, le site passera automatiquement par Gmail.`,
      });
    } else if (fromDomain === "resend.dev") {
      checks.push({ label: `Expéditeur ${fromAddr}`, status: "warn", detail: "Adresse de test Resend : elle n'écrit qu'au propriétaire du compte Resend. Les clients ne recevront rien." });
    } else {
      try {
        const { data, error } = await new Resend(key).domains.list();
        if (error) {
          checks.push(
            error.name === "invalid_api_key"
              ? { label: "Clé Resend", status: "fail", detail: "Clé refusée (invalide ou supprimée). Créez-en une sur resend.com → API Keys." }
              : { label: `Domaine ${fromDomain}`, status: "warn", detail: error.name === "restricted_api_key" ? "Clé « envoi seulement » : état du domaine non lisible, le test d'envoi le confirmera." : error.message },
          );
        } else {
          const d = data?.data.find((x) => fromDomain === x.name || fromDomain.endsWith(`.${x.name}`));
          checks.push(
            !d
              ? { label: `Domaine ${fromDomain}`, status: "fail", detail: "Pas ajouté dans votre compte Resend (resend.com → Domains), ou utilisez Gmail (SMTP_USER / SMTP_PASS)." }
              : d.status === "verified"
                ? { label: `Domaine ${d.name}`, status: "ok", detail: "Vérifié chez Resend" }
                : { label: `Domaine ${d.name}`, status: "fail", detail: `État « ${d.status} » : enregistrements DNS pas encore validés.` },
          );
        }
      } catch (e) {
        checks.push({ label: `Domaine ${fromDomain}`, status: "warn", detail: `Resend injoignable : ${e instanceof Error ? e.message : e}` });
      }
    }
  }

  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" }, select: { notifyEmail: true, email: true } });
  const notify = settings?.notifyEmail || settings?.email || process.env.NOTIFY_EMAIL;
  checks.push(
    notify
      ? { label: "Les notifications (devis, messages) partent vers", status: "ok", detail: notify }
      : { label: "Notifications", status: "fail", detail: "Aucune adresse : remplissez « Email des notifications » ci-dessous." },
  );

  const dest = (to ?? "").trim() || user.email;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dest)) {
    checks.push({ label: "Destinataire du test", status: "fail", detail: `Adresse invalide : ${dest}` });
    return result(checks);
  }
  const { html, text } = await emailLayout(
    "Ça marche !",
    [
      ["Expéditeur", fromAddr],
      ["Destinataire", dest],
      ["Service", provider === "smtp" ? "SMTP (Gmail)" : "Resend"],
      ["Notifications", notify ?? "—"],
    ],
    undefined,
    "Si vous lisez ce message, les emails du site NJ Global Trade fonctionnent : notifications de devis, accusés de réception et réponses aux clients.",
    { eyebrow: "Paramètres · Test d'envoi" },
  );
  const sent = await sendEmailDetailed({ to: dest, subject: "Test des emails · NJ Global Trade", html, text });
  checks.push(
    sent.ok
      ? { label: `Email de test envoyé à ${dest}`, status: "ok", detail: "Vérifiez la boîte de réception (et les spams)." }
      : { label: `Email de test vers ${dest}`, status: "fail", detail: explainSend(sent.error ?? "") },
  );
  return result(checks);
}

function explainSend(msg: string) {
  if (/only send testing emails to your own email/i.test(msg)) return "Resend refuse : sans domaine vérifié, il n'écrit qu'au propriétaire du compte. Utilisez Gmail (SMTP_USER / SMTP_PASS).";
  if (/domain is not verified|not verified/i.test(msg)) return "Resend refuse : le domaine de l'expéditeur n'est pas vérifié. Sans domaine, utilisez Gmail (SMTP_USER / SMTP_PASS).";
  if (/invalid.*api.*key|api key is invalid/i.test(msg)) return "Clé Resend invalide : créez-en une nouvelle sur resend.com → API Keys.";
  if (/535|Username and Password not accepted/i.test(msg)) return "Gmail refuse l'identifiant : utilisez un mot de passe d'application dans SMTP_PASS.";
  if (/Daily user sending limit|limit exceeded/i.test(msg)) return "Limite d'envoi Gmail atteinte pour aujourd'hui (environ 500 emails/jour). Réessayez demain.";
  return msg || "Échec inconnu";
}

/* ------------------------------ Cloudinary ----------------------------- */

// Image PNG 1×1 transparente, pour tester un envoi réel puis la supprimer
const PIXEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const sign = (params: Record<string, string>, secret: string) =>
  createHash("sha1")
    .update(
      Object.keys(params)
        .sort()
        .map((k) => `${k}=${params[k]}`)
        .join("&") + secret,
    )
    .digest("hex");

export async function testCloudinaryAction(): Promise<CheckResult> {
  await requireUser("ADMIN");
  const checks: Check[] = [];
  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();

  const missing = [!cloud && "CLOUDINARY_CLOUD_NAME", !key && "CLOUDINARY_API_KEY", !secret && "CLOUDINARY_API_SECRET"].filter(Boolean);
  if (missing.length) {
    checks.push({ label: "Clés Cloudinary", status: "fail", detail: `Manquant : ${missing.join(", ")}. Sans elles, les images se mettent seulement par adresse (URL).` });
    return result(checks);
  }
  checks.push({ label: "Clés Cloudinary", status: "ok", detail: `Cloud « ${cloud} », clé ${mask(key!)}` });
  if (/^cloudinary:\/\//.test(cloud!) || /\s/.test(cloud!)) {
    checks.push({ label: "Nom du cloud", status: "fail", detail: "CLOUDINARY_CLOUD_NAME doit contenir seulement le nom (ex. « dxxxxxx »), pas l'URL complète." });
    return result(checks);
  }

  // 1. Identifiants acceptés ?
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud!)}/ping`, {
      headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` },
      cache: "no-store",
    });
    if (res.ok) checks.push({ label: "Connexion à Cloudinary", status: "ok", detail: "Identifiants acceptés" });
    else {
      const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      checks.push({
        label: "Connexion à Cloudinary",
        status: "fail",
        detail:
          res.status === 401
            ? "Clé ou secret refusés. Recopiez API Key et API Secret depuis cloudinary.com → Settings → API Keys."
            : res.status === 404
              ? `Cloud « ${cloud} » introuvable : vérifiez CLOUDINARY_CLOUD_NAME.`
              : `Erreur ${res.status} : ${body?.error?.message ?? res.statusText}`,
      });
      return result(checks);
    }
  } catch (e) {
    checks.push({ label: "Connexion à Cloudinary", status: "fail", detail: `Injoignable : ${e instanceof Error ? e.message : e}` });
    return result(checks);
  }

  // 2. Envoi signé (comme depuis le dashboard), puis suppression de l'image de test
  const timestamp = String(Math.round(Date.now() / 1000));
  const up = { folder: "nj-global-trade", public_id: `_test-connexion-${timestamp}`, timestamp };
  const form = new FormData();
  form.append("file", PIXEL);
  Object.entries(up).forEach(([k, v]) => form.append(k, v));
  form.append("api_key", key!);
  form.append("signature", sign(up, secret!));
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud!)}/image/upload`, { method: "POST", body: form, cache: "no-store" });
    const body = (await res.json().catch(() => null)) as { public_id?: string; secure_url?: string; error?: { message?: string } } | null;
    if (!res.ok || !body?.public_id) {
      checks.push({ label: "Envoi d'une image", status: "fail", detail: body?.error?.message ?? `Erreur ${res.status}` });
      return result(checks);
    }
    checks.push({ label: "Envoi d'une image", status: "ok", detail: "Image de test envoyée dans le dossier « nj-global-trade »" });

    const ts = String(Math.round(Date.now() / 1000));
    const del = { public_id: body.public_id, timestamp: ts };
    const dform = new FormData();
    Object.entries(del).forEach(([k, v]) => dform.append(k, v));
    dform.append("api_key", key!);
    dform.append("signature", sign(del, secret!));
    const dres = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud!)}/image/destroy`, { method: "POST", body: dform, cache: "no-store" });
    checks.push(
      dres.ok
        ? { label: "Nettoyage", status: "ok", detail: "Image de test supprimée" }
        : { label: "Nettoyage", status: "warn", detail: `L'image de test « ${body.public_id} » n'a pas pu être supprimée (sans conséquence).` },
    );
  } catch (e) {
    checks.push({ label: "Envoi d'une image", status: "fail", detail: `Injoignable : ${e instanceof Error ? e.message : e}` });
  }
  return result(checks);
}
