import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "../globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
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
    <html lang="fr" className={poppins.variable}>
      <body className="bg-neutral-50">{children}</body>
    </html>
  );
}
