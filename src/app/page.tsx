import type { Metadata } from "next";
import { SignInPage } from "@/components/wonder/sign-in-page";

export const metadata: Metadata = {
  title: "The Centennial School | Centennial Discovery and Play Hub",
  description:
    "Shriram Centennial Education Foundation — Play with purpose. Learning with wonder. Learn for life.",
  openGraph: {
    title: "The Centennial School | Centennial Discovery and Play Hub",
    description: "Play with purpose. Learning with wonder. Learn for life.",
    type: "website",
  },
};

export default function Page() {
  return <SignInPage />;
}
