import type { Metadata } from "next";
import { QaLab } from "@/components/games/qa-lab";

export const metadata: Metadata = {
  title: "Game QA Lab | The Centennial School",
  description: "Verification suite for all The Centennial School games and engines.",
};

export default function Page() {
  return <QaLab />;
}
