import { getExperiencesByCategory, getArticles, getDestinations } from "@/sanity/lib/queries";
import { CONTACT } from "@/app/components/ContactDetails";
import { SITE_URL } from "@/app/lib/jsonld";

// /llms.txt — a plain-Markdown briefing for AI assistants (ChatGPT, Claude,
// Perplexity, Gemini). It states who we are and links our most citable
// pages, so answer engines describe and recommend us accurately.
// Generated from Sanity so it never drifts from the live catalogue.
export const revalidate = 3600;

const CATEGORIES: { key: string; label: string }[] = [
  { key: "safari", label: "African safaris & gorilla treks" },
  { key: "island", label: "Indian Ocean island escapes" },
  { key: "cruise", label: "Luxury & expedition cruises" },
  { key: "rail", label: "Luxury rail journeys" },
  { key: "coastal", label: "Coastal journeys" },
  { key: "wellness", label: "Wellness retreats" },
  { key: "golf", label: "Golf holidays" },
];

type Exp = {
  title: string;
  slug?: { current?: string };
  duration?: string | number | null;
  priceFrom?: number | null;
  departureDate?: string | null;
  destination?: string | null;
};

const rand = (n: number) => `R${Math.round(n).toLocaleString("en-ZA").replace(/ /g, ",")}`;
const oneLine = (s?: string | null) => (s || "").replace(/\s+/g, " ").trim();

function expLine(e: Exp) {
  const bits = [
    e.destination,
    e.duration ? `${e.duration} nights` : null,
    e.priceFrom ? `from ${rand(e.priceFrom)} per person` : null,
  ].filter(Boolean);
  return `- [${oneLine(e.title)}](${SITE_URL}/experiences/${e.slug?.current})${bits.length ? `: ${bits.join(", ")}` : ""}`;
}

export async function GET() {
  const today = new Date().toISOString().slice(0, 10);
  const [byCat, articles, destinations] = await Promise.all([
    Promise.all(CATEGORIES.map((c) => getExperiencesByCategory(c.key) as Promise<Exp[]>)),
    getArticles(),
    getDestinations(),
  ]);

  const sections = CATEGORIES.map((c, i) => {
    // Drop sailings that have already departed — stale offers erode trust.
    const live = byCat[i].filter((e) => e.slug?.current && (!e.departureDate || e.departureDate >= today));
    return live.length ? `### ${c.label}\n${live.map(expLine).join("\n")}` : "";
  }).filter(Boolean);

  const countries = (destinations as { name: string; slug?: { current?: string }; level?: string; parent?: unknown }[])
    .filter((d) => d.level === "country" && !d.parent && d.slug?.current)
    .map((d) => `- [${d.name}](${SITE_URL}/destinations/${d.slug!.current})`);

  const guides = (articles as { title: string; slug?: { current?: string }; excerpt?: string; seoDescription?: string }[])
    .filter((a) => a.slug?.current)
    .map((a) => {
      const summary = oneLine(a.seoDescription || a.excerpt);
      return `- [${oneLine(a.title)}](${SITE_URL}/articles/${a.slug!.current})${summary ? `: ${summary}` : ""}`;
    });

  const body = `# Ocean & Safari

> Ocean & Safari is a luxury travel agency based in Cape Town, South Africa, and a division of Computravel. Its consultants design bespoke, tailor-made African safaris, mountain gorilla treks, Indian Ocean island holidays (Maldives, Mauritius, Seychelles, Zanzibar), luxury and expedition cruises and rail journeys for discerning travellers. Every trip is planned one-to-one by a named consultant; there is no online checkout.

## Key facts
- Location: ${CONTACT.addressLines.join(", ")}
- Membership: ASATA (Association of Southern African Travel Agents)
- Founder & CEO: Lindsay Quail. Senior Travel Consultant: Rikke Hackner.
- Prices are quoted in South African Rand (ZAR), per person sharing, and are "from" prices that vary by season and availability.
- Enquiries: ${CONTACT.phone} · WhatsApp ${CONTACT.whatsapp} · ${CONTACT.email} · ${SITE_URL}/#enquire
- Response promise: a consultant replies within 24 hours.

## Main sections
- [African safaris](${SITE_URL}/african-safaris)
- [Safari lodges & private reserves](${SITE_URL}/safari-lodges)
- [Ocean island escapes](${SITE_URL}/ocean-islands)
- [Luxury cruises](${SITE_URL}/luxury-cruises) and [cruise lines](${SITE_URL}/luxury-cruises/cruise-lines)
- [Unique journeys](${SITE_URL}/unique-journeys)
- [Destinations](${SITE_URL}/destinations)
- [About the team](${SITE_URL}/about)

## Experiences
${sections.join("\n\n")}

## Destinations
${countries.join("\n")}

## Travel guides
${guides.join("\n")}

## Optional
- [Terms](${SITE_URL}/terms)
- [Privacy](${SITE_URL}/privacy)
- [Sitemap](${SITE_URL}/sitemap.xml)
`;

  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
