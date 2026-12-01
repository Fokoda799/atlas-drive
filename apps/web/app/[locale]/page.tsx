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

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: pageUrl,
      languages: {
        en: englishUrl,
        fr: frenchUrl,
        ar: arabicUrl,
        "x-default": frenchUrl,
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: seo.title,
      description: seo.description,
      url: pageUrl,
      locale,
      images: [{
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Kelvo Cars — Car rental in Morocco",
      }],
    },
  };
}

export default async function HomePage({
  params, searchParams,
}: HomePageProps) {
   const { locale } = await params;
  const search = searchParams ? await searchParams : {};
  const t = await getTranslations({ locale, namespace: "SEO.home" });
  const tFaq = await getTranslations({ locale, namespace: "homeFaq" });


  const pageUrl = `${SITE_URL}${getLocalePathname(locale, "/")}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: SITE_NAME,
    url: pageUrl,
    description: t("description"),
    areaServed: {
      "@type": "Country",
      name: "Morocco",
    },
    priceRange: "MAD",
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

      <BackToTop />
    </>
  );
}
