import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pham Hoang Phuc — Front-End Developer",
    short_name: "pahopu",
    description: "Portfolio of Pham Hoang Phuc, Front-End Developer (Vue 3 & React).",
    start_url: "/",
    display: "browser",
    background_color: "#0e3458",
    theme_color: "#0e3458",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
