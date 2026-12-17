import type { MetadataRoute } from "next";
import { db, newsTable } from "@workspace/db";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

const STATIC_ROUTES = ["", "/about", "/services", "/quote", "/book", "/shop", "/discography", "/live", "/news"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const pages: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({ url: `${base}${path}` }));
  try {
    const posts = await db.select({ slug: newsTable.slug, publishedAt: newsTable.publishedAt }).from(newsTable);
    return [...pages, ...posts.map((p) => ({ url: `${base}/news/${p.slug}`, lastModified: p.publishedAt }))];
  } catch (err) {
    console.error("Error building sitemap:", err);
    return pages;
  }
}
