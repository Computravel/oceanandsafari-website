import { pageMetadata } from "@/app/lib/seo";
import CategoryPage from "@/app/components/CategoryPage";

export const revalidate = 30;

export const metadata = pageMetadata({
  title: "Luxury Maldives, Mauritius & Seychelles Holidays | Ocean & Safari",
  description:
    "Overwater villas, private-island resorts and honeymoon escapes across the Maldives, Mauritius, Seychelles and Zanzibar, with exclusive offers arranged by Ocean & Safari.",
  path: "/ocean-islands",
  image: "/maldives.jpg",
});

export default function OceanIslandsPage() {
  return (
    <CategoryPage
      title="Ocean Island Escapes"
      subtitle="Island"
      description="From the turquoise lagoons of the Maldives to the granite shores of the Seychelles — our curated island escapes offer the finest in Indian Ocean luxury."
      heroImage="/maldives.jpg"
      experienceCategory="island"
      articleCategory={["destination-guide", "travel-tips"]}
      accentColor="var(--teal)"
      whoType="resort"
      exploreHeading="Explore Island Escapes"
      ctaQuestion="Ready to plan your island escape?"
      heroCtaLabel="Plan My Island Escape"
      includeOceanIslandSpecials
    />
  );
}