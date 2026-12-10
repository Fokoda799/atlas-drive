"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Container } from "@/components/ui/container";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";
import { DELIVERY_CITIES, type DeliveryCitySlug } from "@/lib/locations";
import { isCityPageReady, type CityPageSlug } from "@/lib/city-content";
import { getLocalePathname } from "@/lib/seo/alternates";
import { BrandWordmark } from "./brand-wordmark";

const CITY_LINKS = [
  { slug: "casablanca", key: "casablanca" },
  { slug: "rabat", key: "rabat" },
  { slug: "marrakech", key: "marrakech" },
  { slug: "tanger", key: "tanger" },
  { slug: "berrechid", key: "berrechid" },
  { slug: "el-jadida", key: "elJadida" },
] as const satisfies readonly {
  slug: DeliveryCitySlug | CityPageSlug;
  key: string;
}[];

const SOCIAL_LINKS = [
  { key: "whatsapp", href: "https://wa.me/212673524015" },
  { key: "instagram", href: "https://www.instagram.com/kelvocars" },
  { key: "facebook", href: "https://www.facebook.com/kelvocars/" },
  { key: "tiktok", href: "https://www.tiktok.com/@kelvocars" },
  { key: "youtube", href: "https://www.youtube.com/@kelvocars" },
] as const;

const LANGUAGES = [
  { locale: "fr", label: "Français" },
  { locale: "en", label: "English" },
  { locale: "ar", label: "العربية" },
] as const;

export function FooterContent() {
  const t = useTranslations("footer");
  const locale = useLocale();
  const pathname = usePathname();
  const homeHref = getLocalePathname(locale, "/");
  const faqHref = `${homeHref}#faq`;

  function getSocialLabel(network: string) {
    return t("socialLabel", { network: t(`social.${network}`) });
  }

  return (
    <footer className="border-t border-border bg-background text-foreground px-3">
      <Container className="py-10 sm:py-12 lg:py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.5fr_0.8fr_0.8fr] lg:gap-12">
          <div className="col-span-2 lg:col-span-1">
            <Link
              href={homeHref}
              aria-label={t("homeLabel")}
              className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <BrandWordmark />
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              {t("description")}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("replyHours")}
            </p>

            <div className="mt-6">
              <h2 className="mb-3 text-sm font-semibold">{t("followUs")}</h2>
              <div className="flex flex-wrap gap-2">
                {SOCIAL_LINKS.map((social) => {
                  const linkClassName =
                    "inline-flex size-11 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
                  const icon = <SocialIcon name={social.key} />;
                  const label = getSocialLabel(social.key);

                  return social.key === "whatsapp" ? (
                    <TrackedContactLink
                      key={social.key}
                      href={social.href}
                      kind="whatsapp"
                      uiLocation="footer"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className={linkClassName}
                    >
                      {icon}
                    </TrackedContactLink>
                  ) : (
                    <a
                      key={social.key}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className={linkClassName}
                    >
                      {icon}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <section aria-labelledby="footer-cities-heading">
            <h2 id="footer-cities-heading" className="mb-3 text-sm font-semibold">
              {t("cities")}
            </h2>
            <ul className="space-y-1">
              {CITY_LINKS.map((cityLink) => {
                const city = DELIVERY_CITIES.find(
                  (item) => item.slug === cityLink.slug
                );
                const href =
                  city?.pagePath && isCityPageReady(city.slug)
                    ? getLocalePathname(locale, city.pagePath)
                    : null;
                const label = t(`city.${cityLink.key}`);

                return (
                  <li key={cityLink.slug}>
                    {href ? (
                      <Link
                        href={href}
                        className="inline-flex min-h-10 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        {label}
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-10 items-center text-sm text-muted-foreground">
                        {label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="footer-kelvo-heading">
            <h2 id="footer-kelvo-heading" className="mb-3 text-sm font-semibold">
              {t("kelvoCars")}
            </h2>
            <ul className="space-y-1">
              <li>
                <Link
                  href={getLocalePathname(locale, "/cars")}
                  className="inline-flex min-h-10 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {t("allCars")}
                </Link>
              </li>
              <li>
                <Link
                  href={faqHref}
                  className="inline-flex min-h-10 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {t("faq")}
                </Link>
              </li>
              <li>
                <TrackedContactLink
                  href="https://wa.me/212673524015"
                  kind="whatsapp"
                  uiLocation="footer"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={getSocialLabel("whatsapp")}
                  className="inline-flex min-h-10 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {t("contact")}
                </TrackedContactLink>
              </li>
            </ul>
          </section>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-5 text-sm text-muted-foreground sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Kelvo Cars</p>

          <nav
            aria-label={t("languageNavigation")}
            className="flex flex-wrap gap-x-5 gap-y-1"
          >
            {LANGUAGES.map((language) => {
              const isCurrent = language.locale === locale;

              return (
                <Link
                  key={language.locale}
                  href={getLocalePathname(language.locale, pathname)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={
                    isCurrent
                      ? "inline-flex min-h-10 items-center font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      : "inline-flex min-h-10 items-center transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  }
                >
                  {language.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </Container>
    </footer>
  );
}

type SocialName = (typeof SOCIAL_LINKS)[number]["key"];

function SocialIcon({ name }: { name: SocialName }) {
  switch (name) {
    case "whatsapp":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M20.52 3.48A11.82 11.82 0 0 0 12.09 0C5.55 0 .22 5.32.22 11.87c0 2.09.55 4.13 1.59 5.92L.12 24l6.35-1.66a11.84 11.84 0 0 0 5.62 1.43h.01c6.54 0 11.87-5.32 11.87-11.87 0-3.17-1.24-6.15-3.45-8.42ZM12.1 21.77h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.77.99 1.01-3.67-.23-.38a9.84 9.84 0 0 1-1.51-5.25c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 7c0 5.44-4.43 9.87-9.86 9.87Zm5.41-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5V11H7v3h2.8v8h3.7Z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M19.6 6.3a5.2 5.2 0 0 1-3.2-4.5V1h-4.1v15.1a3.1 3.1 0 1 1-2.7-3.1v-4.2a7.3 7.3 0 1 0 6.8 7.3V8.4a9.2 9.2 0 0 0 5.1 1.5V5.8c-.7 0-1.3-.1-1.9-.5Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
        </svg>
      );
  }
}
