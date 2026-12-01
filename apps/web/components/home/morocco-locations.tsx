import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { DELIVERY_CITIES } from "@/lib/locations";
import { isCityPageReady } from "@/lib/city-content";
import { getLocalePathname } from "@/lib/seo/alternates";

export async function MoroccoLocations({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "moroccoLocations" });
  const tHome = await getTranslations({ locale, namespace: "homeV2" });
  const tHero = await getTranslations({ locale, namespace: "hero" });

  return (
    <section className="border-t border-border py-16 sm:py-[88px]">
      <Container className="max-w-[1200px] px-5 sm:px-10 lg:px-10">
        <h2 className="mb-8 max-w-[20ch] text-[28px] font-semibold leading-[1.08] tracking-tight text-foreground sm:mb-10 sm:text-[44px]">
          {tHome("locations.title")}
        </h2>

        <ul className="grid grid-cols-1 border-s border-t border-border md:grid-cols-3">
          {DELIVERY_CITIES.map((city) => {
            const cityName = tHero(city.nameKey);
            const airport = city.airportKey ? tHero(city.airportKey) : null;
            const href =
              city.pagePath && isCityPageReady(city.slug)
                ? getLocalePathname(locale, city.pagePath)
                : null;
            const cell = (
              <>
                <h3 className="text-[22px] font-semibold leading-[1.2] tracking-tight text-foreground">
                  {t("cityTitle", { city: cityName })}
                </h3>
                <p className="text-base text-muted-foreground">
                  {airport
                    ? t("deliveryWithAirport", { city: cityName, airport })
                    : t("deliveryInCity", { city: cityName })}
                </p>
                <span className="mt-auto inline-flex items-center gap-2.5 pt-3 text-base font-medium text-fourground">
                  {t("learnMore")}
                  <ArrowRight className="size-4 rtl:rotate-180 " aria-hidden="true" />
                </span>
              </>
            );

            return (
              <li key={city.slug} className="border-e border-b border-border">
                {href ? (
                  <Link
                    href={href}
                    className="group flex min-h-[200px] h-full flex-col gap-2 bg-background px-7 pb-[26px] pt-7 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-primary motion-reduce:transition-none"
                  >
                    {cell}
                  </Link>
                ) : (
                  <div className="flex min-h-[200px] h-full flex-col gap-2 bg-background px-7 pb-[26px] pt-7">{cell}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
