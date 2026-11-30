import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo/site";
import { getLocalePathname } from "@/lib/seo/alternates";
import { CITY_CONTENT, CITY_PAGE_SLUGS } from "@/lib/city-content";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/cars",
    "/location-voiture",
    "/location-voiture/casablanca",
    "/location-voiture/aeroport-casablanca-mohammed-v",
    "/location-voiture/marrakech",
    "/location-voiture/aeroport-marrakech-menara",
    "/location-voiture/economique",
    "/about",
  ];
  const readyCityPaths = CITY_PAGE_SLUGS
    .filter((slug) => CITY_CONTENT[slug].ready)
    .map((slug) => `/location-voiture/${slug}`);

  return routing.locales.flatMap((locale) =>
    [...paths, ...readyCityPaths].map((path) => ({
      url: `${SITE_URL}${getLocalePathname(locale, path)}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.8,
    }))
  );
}