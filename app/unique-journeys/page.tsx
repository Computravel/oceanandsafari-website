import { pageMetadata } from "@/app/lib/seo";
import CategoryPage from "@/app/components/CategoryPage";

export const revalidate = 30;

export const metadata = pageMetadata({
  title: "Luxury Rail, Coastal & Wellness Journeys | Ocean & Safari",
  description:
    "Legendary rail journeys, coastal adventures, wellness retreats and golf holidays for travellers who seek the exceptional, tailor-made by Ocean & Safari.",
  path: "/unique-journeys",
  image: "/seychelles.jpg",
});

export default function UniqueJourneysPage() {
  return (
    <CategoryPage
      title="Unique Journeys"
      subtitle="Journey"
      description="Coastal adventures, legendary rail journeys and extraordinary experiences that defy easy categorisation. For travellers who seek the exceptional."
      heroImage="/seychelles.jpg"
      experienceCategory={["coastal", "rail", "wellness", "golf"]}
      articleCategory={["travel-tips", "community-sustainability"]}
      accentColor="var(--coral)"
    />
  );
}