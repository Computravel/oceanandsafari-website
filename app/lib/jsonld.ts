import { CONTACT } from "@/app/components/ContactDetails";

export const SITE_URL = "https://www.oceanandsafari.com";

/** Sitewide TravelAgency schema, rendered once in the root layout. */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: "Ocean & Safari",
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512.png`,
    telephone: CONTACT.phone,
    email: CONTACT.email,
    address: {
      "@type": "PostalAddress",
      // Mirrors CONTACT.addressLines in app/components/ContactDetails.tsx,
      // split into schema.org's required discrete fields.
      streetAddress: "59 Waterloo Road, Cnr. Waterloo Road & Wolfe Street, Wynberg",
      addressLocality: "Cape Town",
      postalCode: "7800",
      addressCountry: "ZA",
    },
    sameAs: [CONTACT.facebook, CONTACT.instagram, CONTACT.linkedin],
    parentOrganization: {
      "@type": "Organization",
      name: "Computravel",
    },
  };
}

/** Breadcrumb trail for an inner page, e.g. Home > African Safaris > Some Trip. */
export function breadcrumbList(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

interface TouristTripInput {
  title: string;
  seoDescription?: string | null;
  heroImageUrl?: string | null;
  category?: string | null;
  destination?: string | null;
  priceFrom?: number | null;
  path: string;
}

/** Schema for an individual Experience page. */
export function touristTripSchema({
  title,
  seoDescription,
  heroImageUrl,
  category,
  destination,
  priceFrom,
  path,
}: TouristTripInput) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: title,
    description: seoDescription || undefined,
    image: heroImageUrl || undefined,
    touristType: category || undefined,
    itinerary: destination ? { "@type": "Place", name: destination } : undefined,
    url: `${SITE_URL}${path}`,
    // Only included when a real starting price exists — some experiences
    // (e.g. enquiry-only wellness retreats) have no published rate, and a
    // fabricated price would misrepresent the offer.
    offers: priceFrom
      ? {
          "@type": "Offer",
          price: priceFrom,
          priceCurrency: "ZAR",
          url: `${SITE_URL}${path}`,
        }
      : undefined,
    provider: {
      "@type": "TravelAgency",
      name: "Ocean & Safari",
      url: SITE_URL,
    },
  };
}

interface ArticleInput {
  title: string;
  seoDescription?: string | null;
  excerpt?: string | null;
  heroImageUrl?: string | null;
  publishedAt?: string | null;
  path: string;
}

/** Schema for a Journal article page. */
export function articleSchema({
  title,
  seoDescription,
  excerpt,
  heroImageUrl,
  publishedAt,
  path,
}: ArticleInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: seoDescription || excerpt || undefined,
    image: heroImageUrl ? [heroImageUrl] : undefined,
    datePublished: publishedAt || undefined,
    author: { "@type": "Organization", name: "Ocean & Safari" },
    publisher: {
      "@type": "Organization",
      name: "Ocean & Safari",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${path}` },
  };
}
