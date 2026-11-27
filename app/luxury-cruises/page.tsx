import { pageMetadata } from "@/app/lib/seo";
import CategoryPage from "@/app/components/CategoryPage";

export const revalidate = 30;

export const metadata = pageMetadata({
  title: "Luxury & Expedition Cruises | Ocean & Safari",
  description:
    "Ultra-luxury ocean and expedition voyages with Silversea, Seabourn, Explora Journeys, Oceania and more, from the Mediterranean to Antarctica, booked with expert South African cruise specialists.",
  path: "/luxury-cruises",
  image: "/mediterranean.jpg",
});

export default function LuxuryCruisesPage() {
  return (
    <CategoryPage
      title="Luxury Ocean Cruises"
      subtitle="Cruise"
      description="From the Mediterranean to the Indian Ocean — ultra-luxury vessels, all-inclusive fares, and destinations that only the sea can reach."
      heroImage="/mediterranean.jpg"
      experienceCategory="cruise"
      articleCategory="cruise-guides"
      accentColor="var(--cobalt)"
      whoType="cruiseLine"
    />
  );
}