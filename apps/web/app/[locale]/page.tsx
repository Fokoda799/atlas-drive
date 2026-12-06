import { Navbar } from "@/components/layouts/navbar";
import { Hero } from "@/components/home/hero";
import { RateList } from "@/components/home/rate-list";
import { WhyKelvoCars } from "@/components/home/why-kelvo-cars";
import { HowItWorks } from "@/components/home/how-it-works";
import { FinalCta } from "@/components/home/final-cta";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";
import { getLocalePathname } from "@/lib/seo/alternates";
import { LocationFaq } from "@/components/location/location-faq";
import { MoroccoLocations } from "@/components/home/morocco-locations";
import { BackToTop } from "@/components/ui/back-to-top";
import { TrustStrip } from "@/components/home/trust-strip";
import { DELIVERY_CITIES } from "@/lib/locations";

interface HomePageProps {
  params: Promise<{
    locale: string;
  }>;
  searchParams?: Promise<{
    pickupCity?: string;
    pickupAt?: string;
    returnAt?: string;
    category?: string;
  }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const messages = (await import(`../../messages/${locale}.json`)).default;
  const seo = messages.SEO.home;
  const pageUrl = `${SITE_URL}${getLocalePathname(locale, "/")}`;
  const englishUrl = `${SITE_URL}${getLocalePathname("en", "/")}`;
  const frenchUrl = `${SITE_URL}${getLocalePathname("fr", "/")}`;
  const arabicUrl = `${SITE_URL}${getLocalePathname("ar", "/")}`;
  const defaultUrl = new URL("/", SITE_URL).toString();
  const ogImageUrl = `${SITE_URL}/og-image.jpg`;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: pageUrl,
      languages: {
        en: englishUrl,
        fr: frenchUrl,
        ar: arabicUrl,
        "x-default": defaultUrl,
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: seo.title,
      description: seo.description,
      url: pageUrl,
      locale,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: "Kelvo Cars — Car rental in Morocco",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [ogImageUrl],
    },
  };
}

export default async function HomePage({
  params, searchParams,
}: HomePageProps) {
   const { locale } = await params;
  const search = searchParams ? await searchParams : {};
  const tHero = await getTranslations({ locale, namespace: "hero" });
  const tFaq = await getTranslations({ locale, namespace: "homeFaq" });


  const pageUrl = `${SITE_URL}${getLocalePathname(locale, "/")}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    "@id": `${SITE_URL}/#auto-rental`,
    name: SITE_NAME,
    url: pageUrl,
    logo: `${SITE_URL}/images/logo.png`,
    image: `${SITE_URL}/og-image.jpg`,
    telephone: "+212673524015",
    areaServed: DELIVERY_CITIES.map((city) => ({
      "@type": "City",
      name: tHero(city.nameKey),
    })),
    availableLanguage: ["ar", "fr", "en"],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "https://schema.org/Monday",
          "https://schema.org/Tuesday",
          "https://schema.org/Wednesday",
          "https://schema.org/Thursday",
          "https://schema.org/Friday",
          "https://schema.org/Saturday",
          "https://schema.org/Sunday",
        ],
        opens: "08:00",
        closes: "22:00",
      },
    ],
    sameAs: [
      "https://www.instagram.com/kelvocars",
      "https://www.facebook.com/kelvocars/",
      "https://www.tiktok.com/@kelvocars",
      "https://www.youtube.com/@kelvocars",
    ],
  };

  const faqItems = [1, 2, 3, 4, 5].map((i) => ({
    question: tFaq(`items.${i}.question`),
    answer: tFaq(`items.${i}.answer`),
  }));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main>
        <Hero initialSearch={search} />
        <TrustStrip />
        <RateList />
        <MoroccoLocations locale={locale} />
        <WhyKelvoCars />
        <HowItWorks />
        <LocationFaq
          heading={tFaq("heading")}
          items={faqItems}
          variant="home"
        />
        <div id="final-cta">
          <FinalCta />
        </div>
      </main>
    </>
  );
}
