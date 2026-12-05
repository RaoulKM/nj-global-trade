import Image from "next/image";

/** Pages publiques du dashboard (connexion, mot de passe oublié) */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grain relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 py-12">
      <div className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-brand-500/15 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-48 -left-40 size-[30rem] rounded-full bg-cinnabar-500/15 blur-3xl" aria-hidden />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src="/images/logo-light.webp" alt="NJ Global Trade" width={520} height={243} priority className="h-16 w-auto" />
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.25em] text-brand-500">Espace de gestion</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] sm:p-8">{children}</div>
        <p className="mt-6 text-center text-xs text-white/50">Accès réservé à l&apos;équipe NJ Global Trade.</p>
      </div>
    </main>
  );
}
