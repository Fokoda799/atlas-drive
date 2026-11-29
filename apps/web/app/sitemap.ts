import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo/site";
import { getLocalePathname } from "@/lib/seo/alternates";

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

  return routing.locales.flatMap((locale) =>
    paths.map((path) => ({
      url: `${SITE_URL}${getLocalePathname(locale, path)}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.8,
    }))
  );
}