import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Le domaine du dashboard doit être défini dans le .env
if (!process.env.ADMIN_URL) {
  throw new Error(
    '❌ ADMIN_URL manquant dans le .env (ex: ADMIN_URL="http://admin.localhost:3000")',
  );
}

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default withNextIntl(nextConfig);
