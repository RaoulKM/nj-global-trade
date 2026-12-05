import type { Metadata } from "next";
import { ForgotForm } from "@/components/admin/AuthForms";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPage() {
  return <ForgotForm />;
}
