import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getCategories, getProducts } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return [
    { url: siteConfig.url, changeFrequency: "daily", priority: 1 },
    { url: `${siteConfig.url}/ajuda`, changeFrequency: "monthly", priority: 0.3 },
    ...categories.map((c) => ({ url: `${siteConfig.url}/categoria/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: `${siteConfig.url}/produto/${p.slug}`, lastModified: p.created_at, priority: 0.8 })),
  ];
}
