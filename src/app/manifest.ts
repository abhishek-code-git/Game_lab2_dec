import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Centennial Game Lab",
    short_name: "Game Lab",
    start_url: "/",
    display: "standalone",
    icons: [{ src: "/favicon.png", sizes: "512x512", type: "image/png" }],
  };
}
