import type { Metadata } from "next";
import { PortalPage } from "@/components/wonder/portal-page";

export const metadata: Metadata = {
  title: "Teacher Panel | The Centennial School",
  description:
    "Choose a class, prepare an activity, and review learning notes at The Centennial School.",
  openGraph: {
    title: "Teacher Panel | The Centennial School",
    description: "Teacher-led learning activities for The Centennial School.",
    type: "website",
  },
};

export default function Page() {
  return <PortalPage mode="teacher" />;
}
