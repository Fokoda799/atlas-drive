import { Container } from "@/components/ui/container";
import { RentalSearch } from "@/components/home/rental-search";
import { LanguageSwitcher } from "../layouts/language-switcher";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { DeliveryCitySlug } from "@/lib/locations";

interface LocationHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  city?: DeliveryCitySlug;
  bg: string;
  locale: string;
}

export function LocationHero({
  eyebrow,
  title,
  description,
  city,
  bg,
  locale,
}: LocationHeroProps) {
  const isRtl = locale === "ar";
  
  return (
    <section className="relative overflow-hidden border-b border-border bg-background py-12 sm:py-16">
      {/* Language switcher */}
      <div className="absolute left-0 top-0 z-30 flex w-full justify-end px-4 pt-4 sm:px-6 lg:px-8">
        <LanguageSwitcher />
      </div>

      {/* Hero image */}
      <div className={cn(
        "pointer-events-none absolute top-0 hidden h-full w-[50%] md:block lg:w-[50%]",
        isRtl ? "left-0" : "right-0"
      )}>
        <Image
          src={`/images/${bg}-bg.png`}
          alt={`Background image for ${city}`}
          fill
          priority
          sizes="(min-width: 1024px) 42vw, 45vw"
          className="object-cover"
        />

        {/* Fade image into background */}
        <div className={cn(
          "absolute inset-0 from-background via-background/50 to-transparent",
          isRtl ? "bg-gradient-to-l" : "bg-gradient-to-r"
        )} />
      </div>

      {/* Content */}
      <Container className="relative z-20">
        <div className="max-w-2xl">
          <span className="text-xs font-medium uppercase tracking-wide text-primary">
            {eyebrow}
          </span>

          <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>

          <p className="mt-3 max-w-xl text-muted-foreground">
            {description}
          </p>

          <div className="mt-8 max-w-2xl">
            <RentalSearch
              variant="hero"
              value={{ pickupCity: city || "casablanca" }}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
