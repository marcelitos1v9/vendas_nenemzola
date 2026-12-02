import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /api/whatsapp registra cliques: robôs não devem seguir esse link
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/busca", "/sacola"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
