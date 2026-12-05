import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "../globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | NJ Global Admin" },
  robots: { index: false, follow: false },
};

/**
 * Layout racine du dashboard (servi sur admin.njglobaltrade.com).
 * Les liens internes du dashboard s'écrivent SANS le préfixe /admin :
 *   <Link href="/devis">  →  admin.njglobaltrade.com/devis
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={manrope.variable}>
      <body className="bg-neutral-50">{children}</body>
    </html>
  );
}
