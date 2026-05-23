import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { listNotes, getCategoryCounts } from "@/db/queries/notes";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/notes`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/patterns`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/sign-in`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/sign-up`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  // Dynamic notes — best-effort; fall back to static-only if DB isn't reachable.
  try {
    const [allNotes, categoryCounts] = await Promise.all([
      listNotes({ publishedOnly: true }),
      getCategoryCounts(),
    ]);

    const categoryRoutes: MetadataRoute.Sitemap = categoryCounts.map((c) => ({
      url: `${base}/notes/${c.category}`,
      lastModified: c.lastUpdated ? new Date(c.lastUpdated) : now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const noteRoutes: MetadataRoute.Sitemap = allNotes.map((n) => ({
      url: `${base}/notes/${n.category}/${n.slug}`,
      lastModified: n.updatedAt ? new Date(n.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.6,
    }));

    return [...staticRoutes, ...categoryRoutes, ...noteRoutes];
  } catch {
    return staticRoutes;
  }
}
