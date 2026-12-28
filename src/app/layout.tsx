import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { OfflineRegistrar } from "@/components/offline-registrar";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Centennial School | Centennial Discovery and Play Hub",
  description:
    "Shriram Centennial Education Foundation — Play with purpose. Learning with wonder. Learn for life.",
  icons: { icon: { url: "/favicon.png", type: "image/png" } },
  openGraph: {
    title: "The Centennial School | Centennial Discovery and Play Hub",
    description:
      "Shriram Centennial Education Foundation — Play with purpose. Learning with wonder. Learn for life.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Nunito:wght@400;600;700&display=swap"
        />
      </head>
      <body>
        {children}
        <OfflineRegistrar />
      </body>
    </html>
  );
}
