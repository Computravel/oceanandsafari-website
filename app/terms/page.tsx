import LegalPageView from "@/app/components/LegalPageView";
import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/seo";

export const revalidate = 10;

export const metadata: Metadata = pageMetadata({
  title: "Terms | Ocean & Safari Luxury Travel",
  description: "Ocean & Safari's terms and conditions.",
  path: "/terms",
});

export default function TermsPage() {
  return <LegalPageView pageKey="terms" fallbackTitle="Terms & Conditions" />;
}
