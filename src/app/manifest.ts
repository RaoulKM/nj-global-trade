import type { MetadataRoute } from "next";

/** Application installable (Android, Chrome, Edge) : nom, couleurs et icônes */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NJ Global Trade",
    short_name: "NJ Global",
    description: "Sourcing, achats sécurisés et logistique entre la Chine et l'Afrique.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
