import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Le domaine du dashboard se règle dans les variables d'environnement (ADMIN_URL).
// S'il manque, le site public se construit quand même : seul le dashboard est désactivé.
if (!process.env.ADMIN_URL) {
  console.warn(
    '⚠ ADMIN_URL manquant (ex: ADMIN_URL="https://admin.njglobaltrade.com") — le site public fonctionne, le dashboard est désactivé.',
  );
}

// En production, l'URL publique sert au SEO (canonical, sitemap, partages) : on prévient si elle manque
if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL) {
  console.warn('⚠ NEXT_PUBLIC_SITE_URL manquant (ex: "https://njglobaltrade.com") — les liens SEO pointeront vers localhost.');
}

/** En-têtes de sécurité appliqués à toutes les réponses */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Géolocalisation autorisée pour le site lui-même (itinéraire sur la carte), le reste bloqué
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=(), browsing-topics=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Dossiers séparés pour "npm run dev" et "npm run build" : on peut construire la version
  // de production sans arrêter le serveur de dev (sinon les deux écrivent dans .next et se corrompent)
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Images et icônes publiques : cache navigateur 7 jours (+ 30 jours de revalidation en arrière-plan)
      {
        source: "/:dir(images|icons|og)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
    ];
  },
  compress: true,
  images: {
    // AVIF d'abord (souvent 20-30 % plus léger que WebP), puis WebP
    formats: ["image/avif", "image/webp"],
    qualities: [60, 70, 75],
    // Images optimisées mises en cache 30 jours
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default withNextIntl(nextConfig);
