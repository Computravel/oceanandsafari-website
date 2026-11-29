import type { Metadata } from "next";

export const SITE_NAME = "Ocean & Safari";
export const DEFAULT_OG_IMAGE = "/maldives.jpg";

interface PageMetadataInput {
  title: string;
  description?: string | null;
  /** Site-relative path, e.g. "/african-safaris". Resolved against metadataBase. */
  path: string;
  image?: string | null;
  type?: "website" | "article";
}

/**
 * Builds per-page metadata with a self-referencing canonical plus Open Graph
 * and Twitter cards. Next.js merges metadata shallowly, so canonical and
 * openGraph must be set per page — a canonical in the root layout would
 * point every page at the homepage.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
}: PageMetadataInput): Metadata {
  const desc = description || undefined;
  const images = [{ url: image || DEFAULT_OG_IMAGE }];
  return {
    title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: desc,
      url: path,
      siteName: SITE_NAME,
      locale: "en_ZA",
      type,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: images.map((i) => i.url),
    },
  };
}
