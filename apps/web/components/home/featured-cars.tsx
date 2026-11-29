import Link from "next/link";
import { CarCard } from "@/components/domain/car-card";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { getCars } from "@/lib/api/cars";
import { getLocale, getTranslations } from "next-intl/server";
import { getLocalePathname } from "@/lib/seo/alternates";

export async function FeaturedCars() {
  const t = await getTranslations("fleet");
  const locale = await getLocale();

  const cars = (await getCars({ limit: 6 })).data;

  return (
    <section className="py-20 sm:py-24">
      <Container>
        <div className="mb-12 max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">{t("label")}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("title")}</h2>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">{t("description")}</p>
        </div>

        {cars.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {cars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-14 text-center text-muted-foreground">
            <p className="text-base font-medium text-foreground">{t("emptyState")}</p>
            <p className="mt-2 text-sm">{t("emptyStateHint")}</p>
          </div>
        )}

        <div className="mt-12 flex justify-center">
          <Link href={getLocalePathname(locale, "/cars")}>
            <Button variant="outline" size="lg">
              {t("viewAll")}
              <span className="ml-2">→</span>
            </Button>
          </Link>
        </div>
      </Container>
    </section>
  );
}
