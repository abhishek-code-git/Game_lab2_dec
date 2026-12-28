import type { Metadata } from "next";
import { PortalPage } from "@/components/wonder/portal-page";

export const metadata: Metadata = {
  title: "Principal Dashboard | The Centennial School",
  description:
    "Manage classes, children, teachers, syllabus overview, and reports at The Centennial School.",
  openGraph: {
    title: "Principal Dashboard | The Centennial School",
    description: "School administration for The Centennial School Game Lab.",
    type: "website",
  },
};

export default function Page() {
  return <PortalPage mode="owner" />;
}
