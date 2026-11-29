import Link from "next/link";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { RentalSearch } from "./rental-search";
import { getLocalePathname } from "@/lib/seo/alternates";

interface HeroProps {
  initialSearch?: {
    pickupCity?: string;
    pickupAt?: string;
    returnAt?: string;
  };
}

export async function Hero({ initialSearch }: HeroProps) {
  const [t, locale] = await Promise.all([
    getTranslations("hero"),
    getLocale(),
  ]);

  return (
    <section className="relative isolate overflow-hidden" id="find-rental">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <Image src="/images/hero-bg.jpg" alt="" fill priority aria-hidden="true" className="object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-secondary/90 via-secondary/50 to-secondary/20" />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-secondary/80 to-transparent sm:h-36" />
      </div>

      <Container className="relative z-10 flex w-full min-h-screen flex-col items-center justify-start gap-8 text-center py-28 sm:py-28 lg:py-32">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-lg text-white/80">
            {t("description")}
          </p>
          {/* Secondary CTA — doesn't compete with the search widget below,
              but gives users/crawlers an immediate route to the fleet
              without needing to complete the location/date flow first. */}
          <Link
            href={getLocalePathname(locale, "/cars")}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
          >
            {t("browseCars")}
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <RentalSearch value={initialSearch} className="w-full max-w-2xl" uiLocation="hero" />
      </Container>
    </section>
  );
}
