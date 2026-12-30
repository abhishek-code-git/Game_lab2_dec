import type { Metadata } from "next";
import { FacilitiesView } from "@/components/wonder/setup/facilities-view";

export const metadata: Metadata = {
  title: "List of Facilities | School Setup & Readiness",
};

export default function Page() {
  return <FacilitiesView />;
}
