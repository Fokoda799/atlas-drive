import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

// Avoid setting locale cookies or detecting a locale from the request; French
// is served at the unprefixed URL and other locales keep their prefixes.
const intlMiddleware = createMiddleware({ ...routing, localeCookie: false });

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
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
