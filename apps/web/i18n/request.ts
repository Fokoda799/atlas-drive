import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale: localeOverride, requestLocale }) => {
  // Locale overrides are used by explicit next-intl calls. Otherwise the
  // localized layout seeds next-intl's request-locale cache for static routes.
  // Outside the [locale] tree, requestLocale may be undefined and we use the
  // configured default locale as before.
  const requestedLocale = localeOverride ?? (await requestLocale);
  const locale = routing.locales.includes(
    requestedLocale as (typeof routing.locales)[number],
  )
    ? (requestedLocale as (typeof routing.locales)[number])
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
