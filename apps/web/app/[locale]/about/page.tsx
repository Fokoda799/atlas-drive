export const dynamic = "force-static";

import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AboutHero } from "@/components/about/about-hero";
import { AboutContact } from "@/components/about/about-contact";
import { LocationSection } from "@/components/location/location-section";
import { MoroccoLocations } from "@/components/home/morocco-locations";
import { buildLocaleAlternates, getLocalePathname } from "@/lib/seo/alternates";
import { buildOrganizationJsonLd } from "@/lib/seo/json-ld";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";
import { Navbar } from "@/components/layouts/navbar";

const PATH = "/about";
const FOUNDING_YEAR = 2026;

const WHATSAPP_NUMBERS = [
  { number: "+212 712181985", href: "https://wa.me/212712181985" },
  { number: "+212 645629694", href: "https://wa.me/212645629694" },
];

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about.meta" });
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

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  const alternates = buildLocaleAlternates(PATH, locale);

  const fleetCategories = ["economy", "compact", "suv", "luxury"];
  const processSteps = [1, 2, 3, 4, 5, 6];
  const strengths = ["reservation", "transparent", "multilingual", "locations", "clearWebsite", "pricing"];

  return (
    <>
        <Navbar />
        <main className="mt-5">
        <AboutHero
            title={t("hero.title")}
            description={t("hero.description")}
            ctaLabel={t("hero.cta")}
            locale={locale}
        />

        <LocationSection heading={t("whoWeAre.heading")}>
            <p>{t("whoWeAre.paragraph1")}</p>
            <p>{t("whoWeAre.paragraph2")}</p>
        </LocationSection>

        <LocationSection heading={t("whatWeOffer.heading")} tone="muted">
            <p>{t("whatWeOffer.paragraph1")}</p>
            <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {fleetCategories.map((key) => (
                <li key={key} className="rounded-lg border border-border bg-surface p-3 text-center">
                <span className="font-medium text-foreground">{t(`whatWeOffer.categories.${key}`)}</span>
                </li>
            ))}
            </ul>
            <p className="pt-2">
            <Link href={getLocalePathname(locale, "/cars")} className="font-medium text-primary hover:underline">
                {t("whatWeOffer.fleetLink")}
            </Link>
            </p>
        </LocationSection>

        <LocationSection heading={t("howItWorks.heading")}>
            <ol className="list-decimal space-y-2 ps-5">
            {processSteps.map((step) => (
                <li key={step}>{t(`howItWorks.step${step}`)}</li>
            ))}
            </ol>
        </LocationSection>

        <MoroccoLocations locale={locale} />

        <LocationSection heading={t("whyKelvoCars.heading")} tone="muted">
            <ul className="space-y-2">
            {strengths.map((key) => (
                <li key={key} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1 text-primary">•</span>
                <span>{t(`whyKelvoCars.items.${key}`)}</span>
                </li>
            ))}
            </ul>
        </LocationSection>

        <LocationSection heading={t("pickupExperience.heading")}>
            <p>{t("pickupExperience.paragraph1")}</p>
        </LocationSection>

        <AboutContact
            heading={t("contact.heading")}
            description={t("contact.description")}
            ctaLabel={t("contact.cta")}
            ctaHref={getLocalePathname(locale, "/cars")}
            whatsappLabel={t("contact.whatsappLabel")}
            whatsappNumbers={WHATSAPP_NUMBERS}
        />

        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildOrganizationJsonLd({ pageUrl: alternates.canonical, foundingYear: FOUNDING_YEAR })),
            }}
        />
        </main>
    </>
  );
}
