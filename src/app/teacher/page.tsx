import type { Metadata } from "next";
import { PortalPage } from "@/components/wonder/portal-page";

export const metadata: Metadata = {
  title: "Teacher panel | The Centennial Game Lab",
  description:
    "Choose a class, prepare an activity, and review learning notes at Wonder World Preschool.",
  openGraph: {
    title: "Teacher panel | The Centennial Game Lab",
    description: "Teacher-led learning activities for Wonder World Preschool.",
    type: "website",
  },
};

export default function Page() {
  return <PortalPage mode="teacher" />;
}
