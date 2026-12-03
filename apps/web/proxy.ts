import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

// Avoid setting locale cookies or detecting a locale from the request; French
// is served at the unprefixed URL and other locales keep their prefixes.
const intlMiddleware = createMiddleware({ ...routing, localeCookie: false });

const OLD_DOMAIN_HOSTS = new Set(["atlasdrive.space", "www.atlasdrive.space"]);
const LEGACY_CITY_SLUGS = new Set([
  "casablanca",
  "aeroport-casablanca-mohammed-v",
  "marrakech",
  "aeroport-marrakech-menara",
  "economique",
]);

function getLegacyTargetPath(pathname: string): string {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  if (path === "/" || path === "/robots.txt" || path === "/sitemap.xml") {
    return path;
  }

  const localeMatch = path.match(/^\/(en|fr|ar)(\/.*)?$/);
  const locale = localeMatch?.[1] ?? "en";
  const localizedPath = localeMatch ? localeMatch[2] || "/" : path;

  if (localizedPath === "/") {
    return locale === "fr" ? "/" : `/${locale}`;
  }

  const isLegacyRoute =
    localizedPath === "/cars" ||
    /^\/cars\/[^/]+$/.test(localizedPath) ||
    localizedPath === "/about" ||
    localizedPath === "/location-voiture" ||
    (localizedPath.startsWith("/location-voiture/") &&
      LEGACY_CITY_SLUGS.has(localizedPath.slice("/location-voiture/".length)));

  if (isLegacyRoute) {
    return locale === "fr" ? localizedPath : `/${locale}${localizedPath}`;
  }

  if (localizedPath.startsWith("/location-voiture/")) {
    return locale === "fr"
      ? "/location-voiture"
      : `/${locale}/location-voiture`;
  }

  return "/";
}

export default function proxy(request: NextRequest) {
  const host = request.headers
    .get("host")
    ?.replace(/:\d+$/, "")
    .toLowerCase();

  if (host && OLD_DOMAIN_HOSTS.has(host)) {
    const url = new URL(request.url);
    url.protocol = "https:";
    url.hostname = "kelvocars.com";
    url.port = "";
    url.pathname = getLegacyTargetPath(request.nextUrl.pathname);
    return NextResponse.redirect(url, 301);
  }

  const pathname = request.nextUrl.pathname;

  // Canonicalize here so legacy-host redirects can remove the slash directly.
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const url = new URL(request.url);
    url.pathname = pathname.replace(/\/+$/, "");
    return NextResponse.redirect(url, 308);
  }

  if (
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // --------------------------------------------------
  // ADMIN PANEL
  // Do not apply next-intl locale routing to admin pages.
  // --------------------------------------------------
  if (
    pathname === "/admin-panel" ||
    pathname.startsWith("/admin-panel/")
  ) {
    return NextResponse.next();
  }

  // next-intl internally rewrites the unprefixed default-locale URL to its
  // locale segment. Let that internal request reach the route instead of
  // treating it as a public /fr URL that needs canonicalizing.
  if (
    (pathname === `/${routing.defaultLocale}` ||
      pathname.startsWith(`/${routing.defaultLocale}/`)) &&
    request.headers.get("X-NEXT-INTL-LOCALE") === routing.defaultLocale
  ) {
    return NextResponse.next();
  }

  const defaultLocalePrefix = `/${routing.defaultLocale}`;
  if (
    pathname === defaultLocalePrefix ||
    pathname.startsWith(`${defaultLocalePrefix}/`)
  ) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(defaultLocalePrefix.length) || "/";
    return NextResponse.redirect(url, 308);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    {
      source: "/:path*",
      has: [{ type: "host", value: "atlasdrive.space" }],
    },
    {
      source: "/:path*",
      has: [{ type: "host", value: "www.atlasdrive.space" }],
    },
    "/:path*",
  ],
};
