import type { Metadata } from "next";
import { SetPasswordPage } from "@/components/wonder/set-password-page";

export const metadata: Metadata = {
  title: "Set Password | The Centennial School",
  description:
    "Create or reset your password for The Centennial School — Centennial Discovery and Play Hub.",
};

export default function Page() {
  return <SetPasswordPage />;
}
