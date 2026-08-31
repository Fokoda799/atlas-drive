import { routing } from "@/i18n/routing";
import { SITE_URL } from "./site";

// Builds canonical + hreflang alternates for a route that uses the SAME
// path segment across every locale (e.g. /en/location-voiture/casablanca,
// /fr/location-voiture/casablanca — no per-locale slug translation).
export function buildLocaleAlternates(pathname: string, currentLocale: string) {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = `${SITE_URL}/${locale}${pathname}`;
  }
  languages["x-default"] = `${SITE_URL}/${routing.defaultLocale}${pathname}`;

  return {
    canonical: `${SITE_URL}/${currentLocale}${pathname}`,
    languages,  
  };
}
