import { z } from "zod";

/** Règle commune des mots de passe du dashboard */
export const passwordSchema = z
  .string()
  .min(10, "10 caractères minimum")
  .max(200)
  .regex(/[a-zA-Z]/, "Au moins une lettre")
  .regex(/\d/, "Au moins un chiffre");

export const PASSWORD_HINT = "10 caractères minimum, avec au moins une lettre et un chiffre.";
