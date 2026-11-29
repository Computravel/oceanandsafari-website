import { CONTACT } from "@/app/components/ContactDetails";

export const SITE_URL = "https://www.oceanandsafari.com";
const ORG_ID = `${SITE_URL}/#organization`;

/** Sitewide WebSite schema, linked to the organisation by @id. */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Ocean & Safari",
    url: SITE_URL,
    inLanguage: "en-ZA",
    publisher: { "@id": ORG_ID },
  };
}


/** Sitewide TravelAgency schema, rendered once in the root layout. */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": ORG_ID,
    name: "Ocean & Safari",
    alternateName: "Ocean & Safari by Computravel",
    description:
      "Cape Town-based luxury travel specialists designing bespoke Indian Ocean island holidays, African safaris, gorilla treks, luxury cruises and unique journeys for discerning travellers.",
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512.png`,
    image: `${SITE_URL}/maldives.jpg`,
    priceRange: "$$$$",
    currenciesAccepted: "ZAR",
    // Entities generative engines use to decide what this agency is an
    // authority on. Keep aligned with the site's actual product range.
    knowsAbout: [
      "Luxury African safaris",
      "Mountain gorilla trekking in Rwanda and Uganda",
      "Indian Ocean island holidays",
      "Maldives, Mauritius and Seychelles luxury resorts",
      "Luxury and expedition cruises",
      "Honeymoons",
      "Bespoke tailor-made travel",
    ],
    areaServed: [
      { "@type": "Country", name: "South Africa" },
      { "@type": "Place", name: "Worldwide" },
    ],
    founder: { "@type": "Person", name: "Lindsay Quail", jobTitle: "Founder & CEO" },
    memberOf: {
      "@type": "Organization",
      name: "Association of Southern African Travel Agents (ASATA)",
      url: "https://www.asata.co.za",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: CONTACT.phone,
        email: CONTACT.email,
        availableLanguage: ["English"],
      },
    ],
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
    provider: { "@id": ORG_ID },
  };
}

interface ArticleInput {
  title: string;
  seoDescription?: string | null;
  excerpt?: string | null;
  heroImageUrl?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  path: string;
}

/** Schema for a Journal article page. */
export function articleSchema({
  title,
  seoDescription,
  excerpt,
  heroImageUrl,
  publishedAt,
  updatedAt,
  path,
}: ArticleInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: seoDescription || excerpt || undefined,
    image: heroImageUrl ? [heroImageUrl] : undefined,
    datePublished: publishedAt || undefined,
    dateModified: updatedAt || publishedAt || undefined,
    author: { "@type": "Organization", "@id": ORG_ID, name: "Ocean & Safari", url: SITE_URL },
    publisher: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "Ocean & Safari",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${path}` },
  };
}
