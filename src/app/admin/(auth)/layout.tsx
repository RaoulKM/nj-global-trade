import Image from "next/image";
import { BrushSprite, BrushText } from "@/components/ui/Chinese";

/** Pages publiques du dashboard (connexion, mot de passe oublié) : panneau de marque + formulaire */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-[#f7f3ea] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <BrushSprite />

      {/* ---------- Panneau de marque (ordinateur) ---------- */}
      <aside className="relative hidden overflow-hidden bg-ink text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16" aria-hidden>
        <Image src="/images/transport-hero.webp" alt="" fill priority sizes="50vw" className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink/85 to-ink/40" />
        <div className="pointer-events-none absolute -right-32 -top-32 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(247_202_15/0.22),transparent)]" />
        <BrushText text="门户" vertical className="pointer-events-none absolute -right-4 top-1/2 h-[70%] -translate-y-1/2 text-brand-500/[0.09]" />

        <Image src="/images/logo-light.webp" alt="" width={520} height={243} className="relative h-14 w-auto self-start" />

        <div className="relative max-w-md">
          <p className="flex items-center gap-3 text-[13px] font-extrabold uppercase tracking-[0.22em] text-brand-500">
            <span className="h-0.5 w-8 rounded-full bg-brand-500" />
            Espace de l&apos;équipe
          </p>
          <p className="display mt-5 text-6xl leading-[0.92] xl:text-7xl">
            Chaque demande, <span className="text-brand-500">suivie</span> de bout en bout
          </p>
          <p className="mt-5 text-[17px] leading-relaxed text-white/70">
            Devis, messages, réalisations et tarifs : tout ce qu&apos;il faut pour répondre vite aux clients.
          </p>
        </div>

        <div className="relative flex items-center gap-3 text-sm text-white/65">
          <span className="size-2 rounded-full bg-brand-500" />
          Guangzhou
          <span className="h-px w-10 border-t border-dashed border-white/30" />
          Zhenjiang
          <span className="h-px w-10 border-t border-dashed border-white/30" />
          Douala
        </div>
      </aside>

      {/* ---------- Formulaire ---------- */}
      <div className="relative flex items-center justify-center overflow-hidden px-4 py-12 sm:px-8">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[30rem] rounded-full bg-brand-300/40 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-48 -left-40 size-[26rem] rounded-full bg-[#ffd9c2]/60 blur-3xl lg:hidden" aria-hidden />
        <div className="relative w-full max-w-[26rem]">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <Image src="/images/logo.webp" alt="NJ Global Trade" width={520} height={243} priority className="h-14 w-auto" />
            <p className="mt-3 rounded-full bg-white/80 px-3 py-1 text-[13px] font-semibold text-ink/70">Espace de l&apos;équipe</p>
          </div>
          <div className="rounded-[28px] border border-[#ebe5d8] bg-white/90 p-6 shadow-[0_24px_50px_-30px_rgb(60_40_0/0.3)] backdrop-blur sm:p-8">
            {children}
          </div>
          <p className="mt-6 text-center text-xs text-ink/60">Accès réservé à l&apos;équipe NJ Global Trade.</p>
        </div>
      </div>
    </main>
  );
}
