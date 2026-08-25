import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo/site";

const locales = routing.locales;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...locales.map((locale) => ({
      url: `${SITE_URL}/${locale}`,
      changeFrequency: "weekly" as const,
      priority: 1,
    })),

    ...locales.map((locale) => ({
      url: `${SITE_URL}/${locale}/cars`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),

    ...locales.map((locale) => ({
      url: `${SITE_URL}/${locale}/location-voiture/casablanca`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),

    ...locales.map((locale) => ({
      url: `${SITE_URL}/${locale}/location-voiture/aeroport-casablanca-mohammed-v`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
