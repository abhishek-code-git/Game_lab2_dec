import type { Metadata } from "next";
import { GalleryView } from "@/components/wonder/setup/gallery-view";

export const metadata: Metadata = {
  title: "Ambience & Campus Gallery | School Setup & Readiness",
};

export default function Page() {
  return <GalleryView />;
}
