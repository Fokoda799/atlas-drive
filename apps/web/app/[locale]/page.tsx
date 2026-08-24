import { Navbar } from "@/components/layouts/navbar";
import { Footer } from "@/components/layouts/footer";
import { Hero } from "@/components/home/hero";
import { TrustStrip } from "@/components/home/trust-strip";
import { FeaturedCars } from "@/components/home/featured-cars";
import { WhyAtlasDrive } from "@/components/home/why-atlas-drive";
import { HowItWorks } from "@/components/home/how-it-works";
import { FinalCta } from "@/components/home/final-cta";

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
  searchParams,
}: HomePageProps) {
  const params = searchParams ? await searchParams : {};

  return (
    <>
      <Navbar />

      <main>
        <Hero initialSearch={params} />
        <TrustStrip />
        <FeaturedCars />
        <WhyAtlasDrive />
        <HowItWorks />
        <FinalCta />
      </main>

      <Footer />
    </>
  );
}
