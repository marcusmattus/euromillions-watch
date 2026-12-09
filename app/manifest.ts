import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EuroMillions Vision Board",
    short_name: "Vision Board",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0d0b22",
    theme_color: "#0d0b22",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
