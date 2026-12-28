import type { Metadata } from "next";
import { CentralAdminPage } from "@/components/wonder/central-admin-page";

export const metadata: Metadata = {
  title: "Central Admin | The Centennial School Network",
  description:
    "View all Shriram Centennial Education Foundation campuses and open individual school dashboards.",
  openGraph: {
    title: "Central Admin | The Centennial School Network",
    description: "Multi-school overview for Centennial Discovery and Play Hub.",
    type: "website",
  },
};

export default function Page() {
  return <CentralAdminPage />;
}
