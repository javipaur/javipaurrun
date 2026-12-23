import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RunHub - Calendario y buscador de carreras",
    short_name: "RunHub",
    description:
      "Encuentra carreras de todo tipo en toda España: cerca de ti, con filtros y guía para animar.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f7f1",
    theme_color: "#14271f",
    orientation: "portrait-primary",
    categories: ["sports", "lifestyle"],
    lang: "es",
    icons: [
      { src: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
      { src: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
