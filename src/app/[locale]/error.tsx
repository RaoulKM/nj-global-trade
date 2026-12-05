"use client";

import { RotateCcw } from "lucide-react";
import { useLocale } from "next-intl";
import { useEffect } from "react";
import { Link } from "@/i18n/navigation";

/** Erreur inattendue dans une page : message clair + réessayer, sans perdre l'en-tête et le pied de page */
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const en = useLocale() === "en";

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="tone-dark grain flex min-h-[70vh] items-center bg-ink pt-24 text-white">
      <div className="container-site max-w-2xl py-20 text-center">
        <p className="eyebrow justify-center">{en ? "Something went wrong" : "Petit incident"}</p>
        <h1 className="display mt-6 text-5xl sm:text-6xl">{en ? "This page could not load" : "Cette page n'a pas pu se charger"}</h1>
        <p className="mt-5 text-lg text-white/75">
          {en ? "Please try again. If the problem persists, contact us on WhatsApp." : "Réessayez dans un instant. Si le problème persiste, contactez-nous sur WhatsApp."}
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn-gold inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 font-extrabold">
            <RotateCcw className="size-4" aria-hidden />
            {en ? "Try again" : "Réessayer"}
          </button>
          <Link href="/" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/25 px-6 font-bold hover:bg-white/10">
            {en ? "Back to home" : "Retour à l'accueil"}
          </Link>
        </div>
        {error.digest && <p className="mt-8 font-mono text-xs text-white/40">Ref. {error.digest}</p>}
      </div>
    </section>
  );
}
