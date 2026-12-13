import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*", allow: "/",
      // Private / transactional areas, plus internal-search URLs (infinite combinations, no SEO value).
      // Filter + sort URLs stay crawlable on purpose: they carry <meta robots noindex> and a canonical to the clean page.
      disallow: ["/admin", "/api", "/order", "/checkout", "/cart", "/track", "/wishlist", "/o/", "/r/", "/*?q=", "/*&q="],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
