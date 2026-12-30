import type { Metadata } from "next";
import { EnvironmentView } from "@/components/wonder/setup/environment-view";

export const metadata: Metadata = {
  title: "School Ambience & Environment | School Setup & Readiness",
};

export default function Page() {
  return <EnvironmentView />;
}
