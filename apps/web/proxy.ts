import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

// Locale-prefixed URLs are authoritative; avoid Set-Cookie on public page
// responses so shared caches can store them. Client navigation still syncs the
// locale cookie through the original routing config in i18n/navigation.ts.
const intlMiddleware = createMiddleware({ ...routing, localeCookie: false });

const ARABIC_COUNTRIES = new Set([
  "AE", "BH", "DJ", "DZ", "EG", "IQ", "JO", "KM", "KW", "LB", "LY",
  "MA", "MR", "OM", "PS", "QA", "SA", "SD", "SO", "SY", "TN", "YE",
]);

const FRENCH_COUNTRIES = new Set([
  "BE", "BJ", "BF", "BI", "CA", "CD", "CF", "CG", "CH", "CI", "CM",
  "FR", "GA", "GF", "GN", "GP", "LU", "MC", "MG", "ML", "NC", "NE",
  "PF", "RE", "RW", "SC", "SN", "TD", "TG", "VU", "YT",
]);

function localeForCountry(country: string | null) {
  if (country && ARABIC_COUNTRIES.has(country)) return "ar";
  if (country && FRENCH_COUNTRIES.has(country)) return "fr";

  return "en";
}

export default function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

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

  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/en";
    return NextResponse.redirect(url, 308);
  }

  // --------------------------------------------------
  // LOCALE ROUTING
  // --------------------------------------------------
  const hasLocalePrefix = routing.locales.some(
    (locale) =>
      pathname === `/${locale}` ||
      pathname.startsWith(`/${locale}/`),
  );

  if (hasLocalePrefix) {
    return intlMiddleware(request);
  }

  const preferredLocale = request.cookies.get("NEXT_LOCALE")?.value;

  const country =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry");

  const locale = routing.locales.includes(
    preferredLocale as "en" | "fr" | "ar",
  )
    ? preferredLocale!
    : localeForCountry(country?.toUpperCase() ?? null);

  const url = request.nextUrl.clone();

  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;

  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
