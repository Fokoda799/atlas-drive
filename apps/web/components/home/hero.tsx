import { Container } from "@/components/ui/container";
import { RentalSearch } from "./rental-search";
import { useTranslations } from "next-intl";
import Image from "next/image";

interface HeroProps {
  initialSearch?: {
    pickupCity?: string;
    pickupAt?: string;
    returnAt?: string;
  };
}

export function Hero({ initialSearch }: HeroProps) {
  const t = useTranslations("hero");

  return (
    <section className="relative isolate overflow-hidden" id="find-rental">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <Image src="/images/hero-bg.jpg" alt="" fill priority aria-hidden="true" className="object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-secondary/90 via-secondary/50 to-secondary/20" />
        {/* Dedicated scrim behind the fixed navbar — guarantees contrast
            for the header's white text regardless of what part of the
            image object-cover happens to show at the top on a given
            screen size/aspect ratio. Independent of the mood gradient
            above, which is deliberately lightest at the top. */}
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
        </div>

        <RentalSearch value={initialSearch} className="w-full max-w-2xl" />
      </Container>
    </section>
  );
}
