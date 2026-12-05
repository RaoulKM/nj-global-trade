"use client";

import { useEffect } from "react";

/**
 * Erreurs du dashboard.
 * Cas fréquent après un redéploiement : la page ouverte appelle une action
 * de l'ancien build (« Server Action not found ») → on recharge une fois.
 */
const isStaleBuild = (e: Error) => /server action|failed to find|older or newer deployment/i.test(e.message);

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (!isStaleBuild(error)) return;
    const k = "nj-admin-reload";
    if (sessionStorage.getItem(k)) return; // une seule tentative
    sessionStorage.setItem(k, "1");
    window.location.reload();
  }, [error]);

  useEffect(() => {
    const t = setTimeout(() => sessionStorage.removeItem("nj-admin-reload"), 10_000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="mx-auto mt-24 max-w-md rounded-2xl border border-ink/10 bg-white p-8 text-center">
      <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-ink">Une erreur est survenue</h1>
      <p className="mt-2 text-sm text-ink/70">
        {isStaleBuild(error)
          ? "Le dashboard vient d'être mis à jour. Rechargez la page pour continuer."
          : "L'action n'a pas pu aboutir. Réessayez ; si le problème persiste, rechargez la page."}
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={() => reset()} className="rounded-lg border border-ink/15 px-4 py-2 text-sm font-semibold">
          Réessayer
        </button>
        <button onClick={() => window.location.reload()} className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">
          Recharger
        </button>
      </div>
    </div>
  );
}
