"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, CircleAlert, CircleX, ImageUp, Loader2, Mail } from "lucide-react";
import { testCloudinaryAction, testEmailAction, type CheckResult } from "@/actions/admin/diagnostics";
import { Card, CardHeader, buttonCls } from "./ui";
import { cn } from "@/lib/utils";

const ICON = {
  ok: <CheckCircle2 className="mt-0.5 size-[18px] shrink-0 text-emerald-600" aria-label="OK" />,
  warn: <CircleAlert className="mt-0.5 size-[18px] shrink-0 text-brand-700" aria-label="Attention" />,
  fail: <CircleX className="mt-0.5 size-[18px] shrink-0 text-cinnabar-700" aria-label="Problème" />,
};

function Panel({ title, description, icon, button, run }: { title: string; description: string; icon: React.ReactNode; button: string; run: () => Promise<CheckResult> }) {
  const [res, setRes] = useState<CheckResult | null>(null);
  const [pending, start] = useTransition();
  const failed = res?.checks.some((c) => c.status === "fail");
  const warned = res?.checks.some((c) => c.status === "warn");
  return (
    <Card>
      <CardHeader title={title} description={description} />
      <div className="px-5 pb-5">
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => setRes(await run().catch((e) => ({ at: new Date().toISOString(), checks: [{ label: "Test impossible", status: "fail" as const, detail: String(e?.message ?? e) }] }))))}
          className={buttonCls("secondary")}
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
          {pending ? "Test en cours…" : button}
        </button>
        {res && (
          <div aria-live="polite" className="mt-4">
            <p className={cn("mb-2 text-sm font-extrabold", failed ? "text-cinnabar-700" : warned ? "text-brand-800" : "text-emerald-700")}>
              {failed ? "Il y a un problème à corriger." : warned ? "Ça fonctionne, avec un point à vérifier." : "Tout fonctionne."}
            </p>
            <ul className="space-y-2">
              {res.checks.map((c, i) => (
                <li key={i} className="flex gap-2.5 rounded-xl bg-[#faf6ec] px-3 py-2.5">
                  {ICON[c.status]}
                  <span className="text-sm">
                    <span className="font-bold text-ink">{c.label}</span>
                    {c.detail && <span className="mt-0.5 block text-ink/70">{c.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}

export function Diagnostics() {
  return (
    <div className="mb-8 grid gap-4 lg:grid-cols-2">
      <Panel
        title="Emails (Resend)"
        description="Vérifie la clé, l'expéditeur et le domaine, puis vous envoie un vrai email de test."
        icon={<Mail className="size-4" aria-hidden />}
        button="Tester les emails"
        run={testEmailAction}
      />
      <Panel
        title="Images (Cloudinary)"
        description="Vérifie les clés, envoie une petite image de test puis la supprime."
        icon={<ImageUp className="size-4" aria-hidden />}
        button="Tester Cloudinary"
        run={testCloudinaryAction}
      />
    </div>
  );
}
