import type { MetadataRoute } from "next";
import { sanityClient } from "@/sanity/lib/client";
import { SITEMAP_QUERY } from "@/sanity/lib/queries";

export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://wajiharealestate.com";

type Entry = { slug: string; _updatedAt: string };
type SitemapData = { areas: Entry[]; projects: Entry[]; developers: Entry[] };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/areas`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/developers`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: "yearly", priority: 0.2 },
  ];

  let data: SitemapData = { areas: [], projects: [], developers: [] };
  try {
    data = await sanityClient.fetch<SitemapData>(SITEMAP_QUERY, {}, { next: { revalidate: 3600 } });
  } catch (err) {
    console.error("[sitemap] failed to load Sanity data", err);
  }

  const map = (prefix: string, items: Entry[] = [], priority: number) =>
    items.map((i) => ({
      url: `${SITE_URL}/${prefix}/${i.slug}`,
      lastModified: new Date(i._updatedAt),
      changeFrequency: "weekly" as const,
      priority,
    }));

  return [
    ...staticRoutes,
    ...map("areas", data.areas, 0.8),
    ...map("projects", data.projects, 0.9),
    ...map("developers", data.developers, 0.7),
  ];
}
