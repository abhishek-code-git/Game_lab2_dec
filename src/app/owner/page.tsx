import type { Metadata } from "next";
import { PortalPage } from "@/components/wonder/portal-page";

export const metadata: Metadata = {
  title: "Owner dashboard | The Centennial Game Lab",
  description:
    "Manage classes, children, learning activities, weekly plans, and devices at Wonder World Preschool.",
  openGraph: {
    title: "Owner dashboard | The Centennial Game Lab",
    description: "A calm overview of The Centennial Game Lab.",
    type: "website",
  },
};

export default function Page() {
  return <PortalPage mode="owner" />;
}
