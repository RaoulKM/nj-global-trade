"use server";

import { createHash } from "node:crypto";
import { requireUser } from "@/lib/admin/session";

/**
 * Signature d'envoi direct vers Cloudinary : l'image part du navigateur vers Cloudinary
 * (aucune limite de taille côté serveur Vercel). Renvoie null si Cloudinary n'est pas configuré.
 */
export async function getUploadSignature() {
  await requireUser();
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) return null;

  const timestamp = Math.round(Date.now() / 1000);
  const folder = "nj-global-trade";
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex");
  return { cloud, key, timestamp, folder, signature };
}
