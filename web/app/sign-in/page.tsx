import type { Metadata } from "next";
import SignInView from "@/components/sign-in-view";

export const metadata: Metadata = { title: "Sign in — KanjiJourney", robots: { index: false } };

export default function SignInPage() {
  return <SignInView />;
}
