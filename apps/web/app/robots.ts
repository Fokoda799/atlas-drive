import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin-panel/",
        "/api/",
        "/*/cars/*/reserve/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
