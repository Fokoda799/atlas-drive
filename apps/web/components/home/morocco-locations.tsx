import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { DELIVERY_CITIES } from "@/lib/locations";
import { isCityPageReady } from "@/lib/city-content";
import { getLocalePathname } from "@/lib/seo/alternates";

export async function MoroccoLocations({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "moroccoLocations" });
  const tHero = await getTranslations({ locale, namespace: "hero" });

  return (
    <section className="border-y border-border bg-muted/40 py-16 sm:py-20">
      <Container>
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">{t("label")}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("heading")}</h2>
          <p className="mt-3 text-muted-foreground">{t("intro")}</p>
        </div>

        <ul className="grid grid-cols-1 gap-0 md:grid-cols-3">
          {DELIVERY_CITIES.map((city) => {
            const cityName = tHero(city.nameKey);
            const airport = city.airportKey ? tHero(city.airportKey) : null;
            const href =
              city.pagePath && isCityPageReady(city.slug)
                ? getLocalePathname(locale, city.pagePath)
                : null;
            const cell = (
              <>
                <h3 className="font-semibold text-foreground">
                  {t("cityTitle", { city: cityName })}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {airport
                    ? t("deliveryWithAirport", { city: cityName, airport })
                    : t("deliveryInCity", { city: cityName })}
                </p>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
                  {t("learnMore")}
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </span>
              </>
            );

            return (
              <li key={city.slug} className="border border-border">
                {href ? (
                  <Link
                    href={href}
                    className="group block h-full bg-background p-5 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                  >
                    {cell}
                  </Link>
                ) : (
                  <div className="h-full bg-background p-5">{cell}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
