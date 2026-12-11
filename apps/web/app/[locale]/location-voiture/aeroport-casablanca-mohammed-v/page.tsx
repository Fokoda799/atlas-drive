export const dynamic = "force-static";

import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LocationHero } from "@/components/location/location-hero";
import { LocationBreadcrumbs } from "@/components/location/location-breadcrumbs";
import { LocationSection } from "@/components/location/location-section";
import { LocationFaq } from "@/components/location/location-faq";
import { LocationCta } from "@/components/location/location-cta";
import { buildLocaleAlternates, getLocalePathname } from "@/lib/seo/alternates";
import { buildLocalBusinessJsonLd } from "@/lib/seo/json-ld";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";
import { DeliveryCitySlug } from "@/lib/locations";

const PATH = "/location-voiture/aeroport-casablanca-mohammed-v";
const CASABLANCA_PATH = "/location-voiture/casablanca";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "locationCasablancaAirport.meta" });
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

export default async function CasablancaAirportLocationPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "locationCasablancaAirport" });
  const alternates = buildLocaleAlternates(PATH, locale);

  const faqItems = [1, 2, 3, 4, 5, 6, 7].map((i) => ({
    question: t(`faq.items.${i}.question`),
    answer: t(`faq.items.${i}.answer`),
  }));

  const destinations = [
    { key: "rabat", href: null },
    { key: "elJadida", href: null },
    { key: "marrakech", href: getLocalePathname(locale, "/location-voiture/marrakech") },
    { key: "chefchaouen", href: null },
  ].map((d) => ({
    name: t(`destinations.items.${d.key}.name`),
    description: t(`destinations.items.${d.key}.description`),
    href: d.href,
  }));

  const vehicleTypes = [
    {key: "economy", link: getLocalePathname(locale, "/location-voiture/economique"), linkLabel: t("vehicleTypes.economyLink")},
    {key: "automatic", link: null, linkLabel: null}, 
    {key: "family", link: null, linkLabel: null}, 
    {key: "suv", link: null, linkLabel: null}
  
  ].map((v) => ({
    name: t(`vehicleTypes.items.${v.key}.name`),
    description: t(`vehicleTypes.items.${v.key}.description`),
    link: v.link,
    linkLabel: v.linkLabel,
  }));

  return (
    <main>
      <div className="border-b border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
          <LocationBreadcrumbs
            items={[
              { label: t("breadcrumb.home"), href: getLocalePathname(locale, "/") },
              { label: t("breadcrumb.carRental"), href: getLocalePathname(locale, "/cars") },
              { label: t("breadcrumb.airport") },
            ]}
            jsonLdItems={[
              { name: t("breadcrumb.home"), url: `${SITE_URL}${getLocalePathname(locale, "/")}` },
              { name: t("breadcrumb.carRental"), url: `${SITE_URL}${getLocalePathname(locale, "/cars")}` },
              { name: t("breadcrumb.airport"), url: alternates.canonical },
            ]}
          />
        </div>
      </div>

      <LocationHero eyebrow={t("hero.eyebrow")} title={t("hero.title")} description={t("hero.description")} city={t("hero.location") as DeliveryCitySlug} locale={locale} bg="casa-airport" />

      <LocationSection heading={t("whyRent.heading")}>
        <p>{t("whyRent.paragraph1")}</p>
        <p>{t("whyRent.paragraph2")}</p>
      </LocationSection>

      <LocationSection heading={t("airportToCity.heading")} tone="muted">
        <p>{t("airportToCity.paragraph1")}</p>
        <p>{t("airportToCity.paragraph2")}</p>
        <p>
          {t("airportToCity.exploreLinkLead")}{" "}
          <Link href={getLocalePathname(locale, CASABLANCA_PATH)} className="font-medium text-primary hover:underline">
            {t("airportToCity.exploreLinkLabel")}
          </Link>
        </p>
      </LocationSection>

      <LocationSection heading={t("howItWorks.heading")}>
        <ol className="list-decimal space-y-2 ps-5">
          <li>{t("howItWorks.step1")}</li>
          <li>{t("howItWorks.step2")}</li>
          <li>{t("howItWorks.step3")}</li>
          <li>{t("howItWorks.step4")}</li>
          <li>{t("howItWorks.step5")}</li>
        </ol>
      </LocationSection>

      <LocationSection heading={t("pickupReturn.heading")} tone="muted">
        <p>{t("pickupReturn.paragraph1")}</p>
        <p>{t("pickupReturn.paragraph2")}</p>
      </LocationSection>

      <LocationSection heading={t("oneWay.heading")}>
        <p>{t("oneWay.paragraph1")}</p>
      </LocationSection>

      <LocationSection heading={t("flightPlanning.heading")}>
        <p>{t("flightPlanning.paragraph1")}</p>
        <p>{t("flightPlanning.paragraph2")}</p>
      </LocationSection>

      <LocationSection heading={t("driving.heading")} tone="muted">
        <p>{t("driving.paragraph1")}</p>
        <p>{t("driving.paragraph2")}</p>
      </LocationSection>

      <LocationSection heading={t("destinations.heading")}>
        <p>{t("destinations.intro")}</p>
          <ul className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {destinations.map((d) => (
              <li key={d.name} className="rounded-lg border border-border bg-surface p-3">
                <p className="font-medium text-foreground">{d.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>
                {d.href && (
                  <Link href={d.href} className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
                    {t("destinations.learnMore")}
                  </Link>
                )}
              </li>
            ))}
          </ul>
      </LocationSection>

      <LocationSection heading={t("vehicleTypes.heading")} tone="muted">
        <p>{t("vehicleTypes.intro")}</p>
        <ul className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {vehicleTypes.map((v) => (
            <li key={v.name} className="rounded-lg border border-border bg-surface p-3">
              <p className="font-medium text-foreground">{v.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {v.description} <br/>
                {v.link && (
                  <Link
                    href={v.link}
                    className="font-medium text-primary hover:underline"
                  >
                    {v.linkLabel}
                  </Link>
                )}
              </p>
            </li>
          ))}
        </ul>
        <p className="pt-2">
          <Link href={getLocalePathname(locale, "/cars")} className="font-medium text-primary hover:underline">
            {t("vehicleTypes.browseFleetLink")}
          </Link>
        </p>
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
        href={getLocalePathname(locale, "/cars")}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildLocalBusinessJsonLd("Casablanca", getLocalePathname(locale, "/location-voiture/aeroport-casablanca-mohammed-v"))) }}
      />
    </main>
  );
}
