import type { MetadataRoute } from "next";

const BASE_URL = "https://www.oceanandsafari.com";

// Sanity Studio (CMS admin) and internal API routes aren't public content.
const DISALLOW = ["/studio", "/api/"];

// AI search / answer-engine crawlers, named explicitly so the welcome is
// unambiguous (some only act on rules addressed to them). Being crawlable by
// these is what lets ChatGPT, Claude, Perplexity, Gemini and Copilot cite
// and recommend Ocean & Safari.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOW },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: DISALLOW },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
