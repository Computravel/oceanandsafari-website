import LegalPageView from "@/app/components/LegalPageView";
import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/seo";

export const revalidate = 10;

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy | Ocean & Safari Luxury Travel",
  description: "Ocean & Safari's privacy policy.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return <LegalPageView pageKey="privacy" fallbackTitle="Privacy Policy" />;
}
