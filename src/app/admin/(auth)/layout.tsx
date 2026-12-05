import Image from "next/image";

/** Pages publiques du dashboard (connexion, mot de passe oublié) */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f3ea] px-4 py-12">
      <div className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-brand-300/50 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-48 -left-40 size-[30rem] rounded-full bg-[#ffd9c2]/70 blur-3xl" aria-hidden />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src="/images/logo.webp" alt="NJ Global Trade" width={520} height={243} priority className="h-16 w-auto" />
          <p className="mt-3 rounded-full bg-white/80 px-3 py-1 text-[13px] font-semibold text-ink/70">Espace de l&apos;équipe 👋</p>
        </div>
        <div className="rounded-[28px] border border-[#ebe5d8] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(60_40_0/0.35)] sm:p-8">{children}</div>
        <p className="mt-6 text-center text-xs text-ink/65">Accès réservé à l&apos;équipe NJ Global Trade.</p>
      </div>
    </main>
  );
}
