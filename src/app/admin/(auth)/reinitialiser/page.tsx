import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/admin/AuthForms";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-[30px] font-extrabold tracking-[-0.02em]">Lien incomplet</h1>
        <p className="text-sm text-ink/65">Ouvrez le lien reçu par email, ou demandez-en un nouveau.</p>
        <Link href="/mot-de-passe-oublie" className="font-semibold text-brand-700 hover:underline">Demander un lien</Link>
      </div>
    );
  }
  return <ResetForm token={token} />;
}
