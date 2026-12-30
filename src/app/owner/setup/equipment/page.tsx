import type { Metadata } from "next";
import { EquipmentView } from "@/components/wonder/setup/equipment-view";

export const metadata: Metadata = {
  title: "Equipment & Learning Materials | School Setup & Readiness",
};

export default function Page() {
  return <EquipmentView />;
}
