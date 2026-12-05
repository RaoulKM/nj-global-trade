import "server-only";
import { revalidatePath } from "next/cache";

/**
 * Après une modification de contenu dans le dashboard, le site public (pages statiques ISR)
 * est régénéré immédiatement au lieu d'attendre le délai de 60 s.
 */
export function refreshSite() {
  revalidatePath("/", "layout");
}
