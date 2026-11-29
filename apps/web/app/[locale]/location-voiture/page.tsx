export const dynamic = "force-static";

import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AboutHero } from "@/components/about/about-hero";
import { LocationBreadcrumbs } from "@/components/location/location-breadcrumbs";
import { LocationSection } from "@/components/location/location-section";
import { LocationHubLinks } from "@/components/location/location-hub-links";
import { LocationCta } from "@/components/location/location-cta";
import { buildLocaleAlternates, getLocalePathname } from "@/lib/seo/alternates";
import { buildLocalBusinessJsonLd } from "@/lib/seo/json-ld";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";
import { LanguageSwitcher } from "@/components/layouts/language-switcher";

const PATH = "/location-voiture";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "locationHub.meta" });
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

export default async function LocationHubPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "locationHub" });
  const alternates = buildLocaleAlternates(PATH, locale);

  const processSteps = [1, 2, 3, 4, 5, 6];
  const strengths = ["reservation", "transparent", "multilingual", "locations", "clearWebsite", "pricing"];
  const categories = ["economy", "compact", "suv", "luxury"];

  return (
        <main>
        <div className="border-b border-border bg-background">
            <div className="mx-auto max-w-6xl max-h-16 pt-4 sm:px-6 lg:px-8 *:not-first:mb-5 flex items-center justify-between">
                <LocationBreadcrumbs
                    items={[
                    { label: t("breadcrumb.home"), href: getLocalePathname(locale, "/") },
                    { label: t("breadcrumb.carRental") },
                    ]}
                    jsonLdItems={[
                    { name: t("breadcrumb.home"), url: `${SITE_URL}${getLocalePathname(locale, "/")}` },
                    { name: t("breadcrumb.carRental"), url: alternates.canonical },
                    ]}
                />
                <LanguageSwitcher />
            </div>
        </div>

        <AboutHero
            title={t("hero.title")}
            description={t("hero.description")}
            ctaLabel={t("hero.cta")}
            locale={locale}
        />

        <LocationSection heading={t("overview.heading")}>
            <p>{t("overview.paragraph1")}</p>
            <p>{t("overview.paragraph2")}</p>
        </LocationSection>

        <LocationHubLinks locale={locale} />

        <LocationSection heading={t("categories.heading")}>
            <p>{t("categories.paragraph1")}</p>
            <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {categories.map((key) => (
                <li key={key} className="rounded-lg border border-border bg-surface p-3 text-center">
                <span className="font-medium text-foreground">{t(`categories.items.${key}`)}</span>
                </li>
            ))}
            </ul>
            <p className="pt-2">
            <Link href={getLocalePathname(locale, "/location-voiture/economique")} className="font-medium text-primary hover:underline">
                {t("categories.economyLink")}
            </Link>
            </p>
        </LocationSection>

        <LocationSection heading={t("howItWorks.heading")} tone="muted">
            <ol className="list-decimal space-y-2 ps-5">
            {processSteps.map((step) => (
                <li key={step}>{t(`howItWorks.step${step}`)}</li>
            ))}
            </ol>
        </LocationSection>

        <LocationSection heading={t("whyKelvoCars.heading")}>
            <ul className="space-y-2">
            {strengths.map((key) => (
                <li key={key} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1 text-primary">•</span>
                <span>{t(`whyKelvoCars.items.${key}`)}</span>
                </li>
            ))}
            </ul>
        </LocationSection>

        <LocationSection heading={t("availability.heading")} tone="muted">
            <p>{t("availability.paragraph1")}</p>
        </LocationSection>

        <LocationCta
            heading={t("cta.heading")}
            description={t("cta.description")}
            ctaLabel={t("cta.button")}
            href={getLocalePathname(locale, "/cars")}
        />

        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(buildLocalBusinessJsonLd("Morocco", getLocalePathname(locale, "/location-voiture"))) }}
        />
        </main>
  );
}
