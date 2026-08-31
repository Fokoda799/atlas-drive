import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const locationPaths = [
    "/",
    "/cars",
    "/location-voiture/casablanca",
    "/location-voiture/aeroport-casablanca-mohammed-v",
    "/location-voiture/marrakech",
    "/location-voiture/aeroport-marrakech-menara",
  ];

  return routing.locales.flatMap((locale) =>
    locationPaths.map((path) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }))
  );
}
