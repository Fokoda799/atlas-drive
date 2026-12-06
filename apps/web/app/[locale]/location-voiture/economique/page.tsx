import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LocationHero } from "@/components/location/location-hero";
import { LocationBreadcrumbs } from "@/components/location/location-breadcrumbs";
import { LocationSection } from "@/components/location/location-section";
import { LocationFaq } from "@/components/location/location-faq";
import { LocationCta } from "@/components/location/location-cta";
import { CarsGrid } from "@/components/cars/cars-grid";
import { buildLocaleAlternates, getLocalePathname } from "@/lib/seo/alternates";
import { buildLocalBusinessJsonLd, buildCarOffersJsonLd } from "@/lib/seo/json-ld";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";
import { getCars } from "@/lib/api/cars";

const PATH = "/location-voiture/economique";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "locationEconomy.meta" });
  const alternates = buildLocaleAlternates(PATH, locale);

  return {
    title: t("title"),
    description: t("description"),
    alternates,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: t("title"),
      description: t("description"),
      url: alternates.canonical,
      images: [{ url: `${SITE_URL}/og-image.jpg` }],
    },
  };
}

export default async function EconomyCarsLocationPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "locationEconomy" });
  const alternates = buildLocaleAlternates(PATH, locale);

  // Real inventory — same getCars() the /cars page uses, same pricing,
  // same availability rules. No parallel fetch, no hardcoded cars.
  const { data: economyCars } = await getCars({ category: "ECONOMY", limit: 6 });

  const faqItems = [1, 2, 3, 4, 5, 6, 7].map((i) => ({
    question: t(`faq.items.${i}.question`),
    answer: t(`faq.items.${i}.answer`),
  }));

  return (
    <main>
      <div className="border-b border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
          <LocationBreadcrumbs
            items={[
              { label: t("breadcrumb.home"), href: getLocalePathname(locale, "/") },
              { label: t("breadcrumb.carRental"), href: getLocalePathname(locale, "/cars") },
              { label: t("breadcrumb.economy") },
            ]}
            jsonLdItems={[
              { name: t("breadcrumb.home"), url: `${SITE_URL}${getLocalePathname(locale, "/")}` },
              { name: t("breadcrumb.carRental"), url: `${SITE_URL}${getLocalePathname(locale, "/cars")}` },
              { name: t("breadcrumb.economy"), url: alternates.canonical },
            ]}
          />
        </div>
      </div>

      <LocationHero eyebrow={t("hero.eyebrow")} title={t("hero.title")} description={t("hero.description")} locale={locale} bg="eco" />

      <LocationSection heading={t("whyEconomy.heading")}>
        <p>{t("whyEconomy.paragraph1")}</p>
        <p>{t("whyEconomy.paragraph2")}</p>
      </LocationSection>

      <section className="border-y border-border bg-muted/40 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">{t("availableCars.heading")}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">{t("availableCars.intro")}</p>

          <div className="mt-6">
            {economyCars.length > 0 ? (
              <CarsGrid cars={economyCars} />
            ) : (
              <p className="rounded-lg border border-dashed border-border bg-surface p-6 text-sm text-muted-foreground">
                {t("availableCars.empty")}
              </p>
            )}
          </div>

          <p className="mt-6">
            <Link
              href={getLocalePathname(locale, "/cars?category=ECONOMY")}
              className="font-medium text-primary hover:underline"
            >
              {t("availableCars.browseAllLink")}
            </Link>
          </p>
        </div>
      </section>

      <LocationSection heading={t("benefits.heading")}>
        <p>{t("benefits.paragraph1")}</p>
        <p>{t("benefits.paragraph2")}</p>
      </LocationSection>

      <LocationSection heading={t("cityDriving.heading")} tone="muted">
        <p>{t("cityDriving.paragraph1")}</p>
        <p>
          {t("cityDriving.casablancaLead")}{" "}
          <Link href={getLocalePathname(locale, "/location-voiture/casablanca")} className="font-medium text-primary hover:underline">
            {t("cityDriving.casablancaLink")}
          </Link>
        </p>
        <p>
          {t("cityDriving.marrakechLead")}{" "}
          <Link href={getLocalePathname(locale, "/location-voiture/marrakech")} className="font-medium text-primary hover:underline">
            {t("cityDriving.marrakechLink")}
          </Link>
        </p>
      </LocationSection>

      <LocationSection heading={t("longerTrips.heading")}>
        <p>{t("longerTrips.paragraph1")}</p>
        <p>{t("longerTrips.paragraph2")}</p>
      </LocationSection>

      <LocationSection heading={t("choosing.heading")} tone="muted">
        <p>{t("choosing.paragraph1")}</p>
        <p>{t("choosing.paragraph2")}</p>
      </LocationSection>

      <LocationSection heading={t("requirements.heading")}>
        <p>{t("requirements.paragraph1")}</p>
        <p>{t("requirements.paragraph2")}</p>
      </LocationSection>

      <LocationFaq heading={t("faq.heading")} items={faqItems} />

      <LocationCta
        heading={t("cta.heading")}
        description={t("cta.description")}
        ctaLabel={t("cta.button")}
        href={getLocalePathname(locale, "/cars?category=ECONOMY")}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildLocalBusinessJsonLd("Morocco", getLocalePathname(locale, "/location-voiture/economique"))) }}
      />
      {economyCars.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              buildCarOffersJsonLd(
                economyCars.map((car) => ({
                  name: `${car.brand} ${car.model}`,
                  price: car.pricePerDay,
                  currency: "MAD",
                  url: `${SITE_URL}${getLocalePathname(locale, `/cars/${car.slug || car.id}`)}`,
                }))
              )
            ),
          }}
        />
      )}
    </main>
  );
}
