import type { Metadata } from "next";
import { SetupReadinessOverview } from "@/components/wonder/setup/setup-overview";

export const metadata: Metadata = {
  title: "School Setup & Readiness | The Centennial School",
  description: "Plan campus ambience, facilities, equipment, and safety documentation.",
};

export default function Page() {
  return <SetupReadinessOverview />;
}
