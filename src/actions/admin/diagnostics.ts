"use server";

import { createHash } from "node:crypto";
import { Resend } from "resend";
import { requireUser } from "@/lib/admin/session";
import { emailLayout, mailFrom, sendEmailDetailed } from "@/lib/email";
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

export async function testEmailAction(): Promise<CheckResult> {
  const user = await requireUser("ADMIN");
  const checks: Check[] = [];
  const key = process.env.RESEND_API_KEY;
  const from = mailFrom();
  const fromAddr = from.match(/<([^>]+)>/)?.[1] ?? from;
  const fromDomain = fromAddr.split("@")[1]?.toLowerCase() ?? "";

  if (!key) {
    checks.push({ label: "Clé Resend (RESEND_API_KEY)", status: "fail", detail: "Absente : aucun email ne part. Ajoutez-la dans Vercel → Settings → Environment Variables, puis redéployez." });
    return result(checks);
  }
  checks.push({ label: "Clé Resend (RESEND_API_KEY)", status: "ok", detail: `Présente (${mask(key)})` });

  if (!process.env.MAIL_FROM) {
    checks.push({ label: "Expéditeur (MAIL_FROM)", status: "warn", detail: `Absent : utilisation de ${from}. Les adresses @resend.dev ne peuvent écrire qu'au propriétaire du compte Resend.` });
  } else if (fromDomain === "resend.dev") {
    checks.push({ label: "Expéditeur (MAIL_FROM)", status: "warn", detail: `${fromAddr} : adresse de test Resend. Elle ne peut écrire qu'au propriétaire du compte : les clients ne recevront rien. Utilisez une adresse sur votre domaine vérifié.` });
  } else {
    checks.push({ label: "Expéditeur (MAIL_FROM)", status: "ok", detail: fromAddr });
  }

  // Domaine vérifié chez Resend ? (une clé limitée à l'envoi ne peut pas lister les domaines)
  if (fromDomain && fromDomain !== "resend.dev") {
    try {
      const { data, error } = await new Resend(key).domains.list();
      if (error) {
        checks.push(
          error.name === "restricted_api_key"
            ? { label: `Domaine ${fromDomain}`, status: "warn", detail: "Clé « envoi seulement » : impossible de lire l'état du domaine. Le test d'envoi ci-dessous le confirmera." }
            : error.name === "invalid_api_key"
              ? { label: "Clé Resend", status: "fail", detail: "Clé refusée par Resend (invalide ou supprimée). Créez-en une nouvelle sur resend.com → API Keys." }
              : { label: `Domaine ${fromDomain}`, status: "warn", detail: `Lecture impossible : ${error.message}` },
        );
      } else {
        const d = data?.data.find((x) => fromDomain === x.name || fromDomain.endsWith(`.${x.name}`));
        if (!d) checks.push({ label: `Domaine ${fromDomain}`, status: "fail", detail: "Ce domaine n'est pas ajouté dans votre compte Resend : ajoutez-le (resend.com → Domains) et placez les enregistrements DNS." });
        else if (d.status === "verified") checks.push({ label: `Domaine ${d.name}`, status: "ok", detail: "Vérifié chez Resend" });
        else checks.push({ label: `Domaine ${d.name}`, status: "fail", detail: `État « ${d.status} » : les enregistrements DNS (SPF/DKIM) ne sont pas encore validés.` });
      }
    } catch (e) {
      checks.push({ label: `Domaine ${fromDomain}`, status: "warn", detail: `Resend injoignable : ${e instanceof Error ? e.message : e}` });
    }
  }

  // Adresse qui reçoit les notifications
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" }, select: { notifyEmail: true, email: true } });
  const notify = settings?.notifyEmail || settings?.email || process.env.NOTIFY_EMAIL;
  checks.push(
    notify
      ? { label: "Notifications envoyées à", status: "ok", detail: notify }
      : { label: "Notifications envoyées à", status: "fail", detail: "Aucune adresse : remplissez « Email des notifications » ci-dessous." },
  );

  // Envoi réel vers l'administrateur connecté
  const { html, text } = emailLayout(
    "Test d'envoi réussi ✓",
    [
      ["Expéditeur", fromAddr],
      ["Destinataire", user.email],
      ["Notifications", notify ?? "—"],
    ],
    undefined,
    "Si vous lisez ce message, les emails du site NJ Global Trade fonctionnent : notifications de devis, accusés de réception et réponses aux clients.",
  );
  const sent = await sendEmailDetailed({ to: user.email, subject: "Test des emails · NJ Global Trade", html, text });
  checks.push(
    sent.ok
      ? { label: `Email de test envoyé à ${user.email}`, status: "ok", detail: "Vérifiez votre boîte de réception (et les spams)." }
      : { label: `Email de test vers ${user.email}`, status: "fail", detail: explainResend(sent.error ?? "") },
  );
  return result(checks);
}

function explainResend(msg: string) {
  if (/only send testing emails to your own email/i.test(msg)) return "Resend refuse : avec l'adresse de test resend.dev, seuls les emails vers le propriétaire du compte partent. Vérifiez votre domaine et changez MAIL_FROM.";
  if (/domain is not verified|not verified/i.test(msg)) return "Resend refuse : le domaine de MAIL_FROM n'est pas vérifié. Terminez la vérification DNS sur resend.com → Domains.";
  if (/invalid.*api.*key|api key is invalid/i.test(msg)) return "Clé Resend invalide : créez-en une nouvelle sur resend.com → API Keys et remplacez RESEND_API_KEY.";
  if (/from/i.test(msg) && /invalid/i.test(msg)) return `Adresse d'expédition invalide. Format attendu : NJ Global Trade <contact@votre-domaine.com>. (${msg})`;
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
