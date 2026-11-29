import LegalPlaceholderPage from "@/app/components/LegalPlaceholderPage";
import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "POPIA Compliance | Ocean & Safari Luxury Travel",
  description: "Ocean & Safari's POPIA compliance statement.",
  path: "/popia",
});

export default function PopiaPage() {
  return <LegalPlaceholderPage title="POPIA Compliance" />;
}
