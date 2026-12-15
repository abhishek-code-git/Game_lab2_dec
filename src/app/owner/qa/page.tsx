import type { Metadata } from "next";
import { QaLab } from "@/components/games/qa-lab";

export const metadata: Metadata = {
  title: "Game QA Lab | The Centennial Game Lab",
  description: "Owner-only verification lab for all Wonder World games and engines.",
};

export default function Page() {
  return <QaLab />;
}
