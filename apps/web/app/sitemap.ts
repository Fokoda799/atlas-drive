import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site";

const locales = ["fr", "en", "ar"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...locales.map((locale) => ({
      url: `${SITE_URL}/${locale}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 1,
    })),

    ...locales.map((locale) => ({
      url: `${SITE_URL}/${locale}/cars`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
