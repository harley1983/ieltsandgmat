import type { MetadataRoute } from "next";

/** Lets phones install the site on the Home Screen and open it like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Exam Practice: GMAT and IELTS",
    short_name: "Mochi Exam",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f0e8",
    theme_color: "#f3f0e8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
