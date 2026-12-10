import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo/site";
import { getLocalePathname } from "@/lib/seo/alternates";
import { CITY_CONTENT, CITY_PAGE_SLUGS } from "@/lib/city-content";

export const revalidate = 3600;

interface SitemapCar {
  id: string;
  slug: string | null;
  updatedAt: string;
}

async function getActiveCarsForSitemap(): Promise<SitemapCar[]> {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1")
    .replace(/\/+$/, "");
  try {
    const response = await fetch(`${apiUrl}/cars/sitemap`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      throw new Error(`Car sitemap endpoint returned HTTP ${response.status}.`);
    }
    const payload = (await response.json()) as {
      success?: boolean;
      data?: SitemapCar[];
    };
    if (!payload.success || !Array.isArray(payload.data)) {
      throw new Error("Car sitemap endpoint returned an invalid response.");
    }
    return payload.data;
  } catch (error) {
    console.warn("Could not load active cars for the sitemap.", error);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const activeCars = await getActiveCarsForSitemap();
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

  const staticEntries = routing.locales.flatMap((locale) =>
    [...paths, ...readyCityPaths].map((path) => ({
      url: `${SITE_URL}${getLocalePathname(locale, path)}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.8,
    }))
  );
  const carEntries = routing.locales.flatMap((locale) =>
    activeCars.map((car) => ({
      url: `${SITE_URL}${getLocalePathname(locale, `/cars/${car.slug || car.id}`)}`,
      lastModified: new Date(car.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  );
  return [...staticEntries, ...carEntries];
}