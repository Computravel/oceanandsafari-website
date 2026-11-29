import type { MetadataRoute } from "next";
import {
  getExperienceSlugs,
  getArticleSlugs,
  getDestinationSlugs,
  getLodgeSlugs,
  getResortSlugs,
  getCruiseLineSlugs,
  getBeachcomberSpecialIdentities,
} from "@/sanity/lib/queries";

const BASE_URL = "https://www.oceanandsafari.com";

// Matches the ISR cadence most pages on the site already use.
export const revalidate = 3600;

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/ocean-islands", priority: 0.9, changeFrequency: "weekly" },
  { path: "/luxury-cruises", priority: 0.9, changeFrequency: "weekly" },
  { path: "/luxury-cruises/cruise-lines", priority: 0.8, changeFrequency: "weekly" },
  { path: "/african-safaris", priority: 0.9, changeFrequency: "weekly" },
  { path: "/safari-lodges", priority: 0.8, changeFrequency: "weekly" },
  { path: "/unique-journeys", priority: 0.8, changeFrequency: "weekly" },
  { path: "/destinations", priority: 0.9, changeFrequency: "weekly" },
  { path: "/articles", priority: 0.8, changeFrequency: "daily" },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/popia", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [experiences, articles, destinations, lodges, resorts, cruiseLines, specials] = await Promise.all([
    getExperienceSlugs(),
    getArticleSlugs(),
    getDestinationSlugs(),
    getLodgeSlugs(),
    getResortSlugs(),
    getCruiseLineSlugs(),
    getBeachcomberSpecialIdentities(),
  ]);

  type Row = { slug?: string; identity?: string; _updatedAt?: string };
  const lastMod = (r: Row) => (r._updatedAt ? new Date(r._updatedAt) : undefined);

  // Static/listing pages change whenever their content does, so use the most
  // recent CMS edit rather than the build time (a uniform build timestamp
  // teaches crawlers to ignore lastmod).
  const all: Row[] = [...experiences, ...articles, ...destinations, ...lodges, ...resorts, ...cruiseLines, ...specials];
  const newest = all.reduce<Date | undefined>((acc, r) => {
    const d = lastMod(r);
    return d && (!acc || d > acc) ? d : acc;
  }, undefined);

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified: newest,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const dynamicEntries: MetadataRoute.Sitemap = [
    ...experiences.map((e: Row) => ({
      url: `${BASE_URL}/experiences/${e.slug}`,
      lastModified: lastMod(e),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...articles.map((a: Row) => ({
      url: `${BASE_URL}/articles/${a.slug}`,
      lastModified: lastMod(a),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...destinations.map((d: Row) => ({
      url: `${BASE_URL}/destinations/${d.slug}`,
      lastModified: lastMod(d),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...lodges.map((l: Row) => ({
      url: `${BASE_URL}/safari-lodges/${l.slug}`,
      lastModified: lastMod(l),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...resorts.map((r: Row) => ({
      url: `${BASE_URL}/ocean-islands/resorts/${r.slug}`,
      lastModified: lastMod(r),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...cruiseLines.map((c: Row) => ({
      url: `${BASE_URL}/luxury-cruises/cruise-lines/${c.slug}`,
      lastModified: lastMod(c),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...specials.map((s: Row) => ({
      url: `${BASE_URL}/ocean-islands/specials/${s.identity}`,
      lastModified: lastMod(s),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];

  return [...staticEntries, ...dynamicEntries];
}
