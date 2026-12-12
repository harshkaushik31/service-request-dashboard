import type { MetadataRoute } from "next";

// Web App Manifest (served at /manifest.webmanifest). This is what makes the app installable: name, icons, start URL and "standalone" display so it opens full-screen like a native app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Service Desk",
    short_name: "Service Desk",
    description: "View and update your assigned service requests",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fff4e0",
    theme_color: "#fff4e0",
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}