import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Centennial Discovery and Play Hub",
    short_name: "Discovery Hub",
    start_url: "/",
    display: "standalone",
    icons: [{ src: "/favicon.png", sizes: "512x512", type: "image/png" }],
  };
}
