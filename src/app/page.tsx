import type { Metadata } from "next";
import { SignInPage } from "@/components/wonder/sign-in-page";

export const metadata: Metadata = {
  title: "The Centennial Game Lab | Adult sign in",
  description: "Sign in to Wonder World Preschool’s teacher and owner learning lab.",
  openGraph: {
    title: "The Centennial Game Lab",
    description: "A brighter way for teachers and children to learn together.",
    type: "website",
  },
};

export default function Page() {
  return <SignInPage />;
}
