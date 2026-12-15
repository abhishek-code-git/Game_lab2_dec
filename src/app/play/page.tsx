import type { Metadata } from "next";
import { PlayPage } from "@/components/wonder/play-zone";

export const metadata: Metadata = {
  title: "Child learning zone | The Centennial Game Lab",
  description: "A kind, teacher-led learning activity for young children.",
  openGraph: {
    title: "Child learning zone | The Centennial Game Lab",
    description: "A playful learning activity with gentle prompts.",
    type: "website",
  },
};

export default function Page() {
  return <PlayPage />;
}
