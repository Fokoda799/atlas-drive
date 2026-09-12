import { Navbar } from "@/components/layouts/navbar";
import { Footer } from "@/components/layouts/footer";
import { Hero } from "@/components/home/hero";
import { TrustStrip } from "@/components/home/trust-strip";
import { FeaturedCars } from "@/components/home/featured-cars";
import { WhyAtlasDrive } from "@/components/home/why-atlas-drive";
import { HowItWorks } from "@/components/home/how-it-works";
import { FinalCta } from "@/components/home/final-cta";
import { getTranslations } from "next-intl/server";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";
import { LocationFaq } from "@/components/location/location-faq";
import { MoroccoLocations } from "@/components/home/morocco-locations";

interface HomePageProps {
  params: Promise<{
    locale: string;
  }>;
  searchParams?: Promise<{
    pickupCity?: string;
    pickupAt?: string;
    returnAt?: string;
  }>;
}

export default async function HomePage({
  params, searchParams,
}: HomePageProps) {
   const { locale } = await params;
  const search = searchParams ? await searchParams : {};
  const t = await getTranslations({ locale, namespace: "SEO.home" });
  const tFaq = await getTranslations({ locale, namespace: "homeFaq" });


  const pageUrl = `${SITE_URL}/${locale}`;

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
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main>
        <Hero initialSearch={search} />
        <TrustStrip />
        <MoroccoLocations />
        <FeaturedCars />
        <WhyAtlasDrive />
        <HowItWorks />
        <LocationFaq heading={tFaq("heading")} items={faqItems} />
        <FinalCta />
      </main>

      <Footer />
    </>
  );
}
