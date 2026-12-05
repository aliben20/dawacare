import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DAWACARE — Pharmacie en ligne",
    short_name: "DAWACARE",
    description:
      "Produits de santé, bien-être et parapharmacie disponibles en ligne en Algérie.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfaf5",
    theme_color: "#064b38",
    lang: "fr-DZ",
    dir: "auto",
    categories: ["health", "shopping", "medical"]
  };
}
