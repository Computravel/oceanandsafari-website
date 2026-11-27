import { pageMetadata } from "@/app/lib/seo";
import CategoryPage from "@/app/components/CategoryPage";

export const revalidate = 30;

export const metadata = pageMetadata({
  title: "Luxury African Safaris & Gorilla Treks | Ocean & Safari",
  description:
    "Private-reserve safaris in the Serengeti, Okavango Delta, Ngorongoro and Sabi Sands, plus mountain gorilla treks in Rwanda and Uganda. Tailor-made by our Cape Town safari specialists.",
  path: "/african-safaris",
  image: "/serengeti.jpg",
});

export default function AfricanSafarisPage() {
  return (
    <CategoryPage
      title="African Safari Journeys"
      subtitle="Safaris"
      description="The Serengeti at dawn. The Okavango Delta by mokoro. The great migration in full flight. Africa's wildlife reserves offer experiences that change the way you see the world."
      heroImage="/serengeti.jpg"
      experienceCategory="safari"
      articleCategory="safari-guides"
      accentColor="var(--gold)"
      whoType="lodge"
    />
  );
}