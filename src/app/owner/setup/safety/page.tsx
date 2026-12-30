import type { Metadata } from "next";
import { SafetyView } from "@/components/wonder/setup/safety-view";

export const metadata: Metadata = {
  title: "Safety, Licensing & Insurance | School Setup & Readiness",
};

export default function Page() {
  return <SafetyView />;
}
