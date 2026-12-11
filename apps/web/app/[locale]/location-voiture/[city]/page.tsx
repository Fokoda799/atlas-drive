import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { LanguageSwitcher } from "@/components/layouts/language-switcher";
import { RentalSearch } from "@/components/home/rental-search";
import { LocationBreadcrumbs } from "@/components/location/location-breadcrumbs";
import { LocationSection } from "@/components/location/location-section";
import { LocationFaq } from "@/components/location/location-faq";
import { LocationCta } from "@/components/location/location-cta";
import {
  CITY_CONTENT,
  CITY_PAGE_LABELS,
  CITY_PAGE_SLUGS,
  isCityContentSlug,
  type CityPageLocale,
} from "@/lib/city-content";
import { DELIVERY_CITIES, DeliveryCitySlug } from "@/lib/locations";
import { buildLocaleAlternates, getLocalePathname } from "@/lib/seo/alternates";
import { buildLocalBusinessJsonLd } from "@/lib/seo/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";
import { routing } from "@/i18n/routing";

export const dynamic = "force-static";
export const dynamicParams = false;

interface CityPageProps {
  params: Promise<{ locale: string; city: string }>;
}

function getCity(citySlug: string) {
  return DELIVERY_CITIES.find((city) => city.slug === citySlug);
}

export function generateStaticParams() {
  return CITY_PAGE_SLUGS.map((city) => ({ city }));
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { locale, city: citySlug } = await params;
  if (!isCityContentSlug(citySlug) || !routing.locales.includes(locale as CityPageLocale)) {
    notFound();
  }

  const city = getCity(citySlug);
  if (!city) notFound();

  const tHero = await getTranslations({ locale, namespace: "hero" });
  const cityName = tHero(city.nameKey);
  const content = CITY_CONTENT[citySlug][locale as CityPageLocale];
  const path = `/location-voiture/${citySlug}`;
  const localeAlternates = buildLocaleAlternates(path, locale);
  const title =
    locale === "fr"
      ? `Location voiture à ${cityName} avec livraison | Kelvo Cars`
      : locale === "ar"
        ? `كراء سيارة في ${cityName} مع التوصيل | Kelvo Cars`
        : `Car rental in ${cityName} with delivery | Kelvo Cars`;

  return {
    title,
    description: content.metaDescription,
    alternates: CITY_CONTENT[citySlug].ready
      ? localeAlternates
      : { canonical: localeAlternates.canonical },
    robots: CITY_CONTENT[citySlug].ready
      ? undefined
      : { index: false, follow: true },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description: content.metaDescription,
      url: localeAlternates.canonical,
      images: [{ url: `${SITE_URL}/og-image.jpg` }],
    },
  };
}

export default async function CityLocationPage({ params }: CityPageProps) {
  const { locale, city: citySlug } = await params;
  if (!isCityContentSlug(citySlug) || !routing.locales.includes(locale as CityPageLocale)) {
    notFound();
  }

  const city = getCity(citySlug);
  if (!city) notFound();

  const tHero = await getTranslations({ locale, namespace: "hero" });
  const tCityCta = await getTranslations({ locale, namespace: "cityCta" });
  const cityName = tHero(city.nameKey);
  const content = CITY_CONTENT[citySlug][locale as CityPageLocale];
  const labels = CITY_PAGE_LABELS[locale as CityPageLocale];
  const path = `/location-voiture/${citySlug}`;
  const canonical = buildLocaleAlternates(path, locale).canonical;

  return (
    <main>
      <div className="border-b border-border bg-background">
        <Container className="flex justify-end pt-4">
          <LanguageSwitcher />
        </Container>
        <Container className="pt-4">
          <LocationBreadcrumbs
            items={[
              { label: labels.breadcrumbHome, href: getLocalePathname(locale, "/") },
              { label: labels.breadcrumbCars, href: getLocalePathname(locale, "/cars") },
              { label: cityName },
            ]}
            jsonLdItems={[
              {
                name: labels.breadcrumbHome,
                url: `${SITE_URL}${getLocalePathname(locale, "/")}`,
              },
              {
                name: labels.breadcrumbCars,
                url: `${SITE_URL}${getLocalePathname(locale, "/cars")}`,
              },
              { name: cityName, url: canonical },
            ]}
          />
        </Container>
      </div>

      <section className="border-b border-border bg-background py-12 sm:py-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-wide text-primary">
              {labels.heroEyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {content.heroTitle}
            </h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">{content.intro}</p>
            <div className="mt-8 max-w-2xl">
              <RentalSearch
                variant="hero"
                value={{ pickupCity: city.searchValue as DeliveryCitySlug }}
              />
            </div>
          </div>
        </Container>
      </section>

      <LocationSection heading={labels.deliveryHeading}>
        <p className="whitespace-pre-line">{content.deliveryNotes}</p>
        {content.airport && <p>{content.airport}</p>}
      </LocationSection>

      <LocationSection
        heading={labels.whyHeading.replace("{city}", cityName)}
        tone="muted"
      >
        {content.whyHere.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </LocationSection>

      <LocationFaq heading={labels.faqHeading} items={content.faq} />

      <LocationCta
        heading={tCityCta("title")}
        description={tCityCta("description")}
        ctaLabel={labels.ctaButton}
        href={getLocalePathname(locale, "/cars")}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildLocalBusinessJsonLd(cityName, getLocalePathname(locale, path)),
          ),
        }}
      />
    </main>
  );
}
