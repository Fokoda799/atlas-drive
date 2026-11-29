import { routing } from "@/i18n/routing";
import { SITE_URL } from "./site";

export function getLocalePathname(locale: string, pathname: string) {
  const path = pathname.startsWith("/")
    ? pathname
    : `/${pathname}`;
  const localePrefix = new RegExp(`^/(${routing.locales.join("|")})(?=/|\\?|$)`);
  const unprefixedPath = path.replace(localePrefix, "") || "/";

  if (locale === routing.defaultLocale) {
    return unprefixedPath;
  }

  return `/${locale}${unprefixedPath === "/" ? "" : unprefixedPath}`;
}

// Builds canonical + hreflang alternates for a route that uses the SAME
// path segment across every locale.
export function buildLocaleAlternates(pathname: string, currentLocale: string) {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = `${SITE_URL}${getLocalePathname(locale, pathname)}`;
  }
  languages["x-default"] = `${SITE_URL}${getLocalePathname(routing.defaultLocale, pathname)}`;

  return {
    canonical: `${SITE_URL}${getLocalePathname(currentLocale, pathname)}`,
    languages,  
  };
}
