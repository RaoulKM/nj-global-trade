import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Manrope } from "next/font/google";
import "../globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const shoulders = Big_Shoulders({ subsets: ["latin"], variable: "--font-shoulders", display: "swap", adjustFontFallback: false });

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · NJ Global Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#fffdf8" };

/**
 * Layout racine du dashboard (servi sur ADMIN_URL, ex: admin.njglobaltrade.com).
 * Les liens internes s'écrivent SANS le préfixe /admin : <Link href="/devis"> → admin.xxx.com/devis
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${shoulders.variable}`}>
      <body className="min-h-screen bg-[#f7f3ea] font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
