import Link from "next/link";
import { CarCard } from "@/components/domain/car-card";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { getCars } from "@/lib/api/cars";
import { getLocale, getTranslations } from "next-intl/server";

export async function FeaturedCars() {
  const t = await getTranslations("fleet");
  const locale = await getLocale();

  // let cars: Awaited<ReturnType<typeof getCars>>["data"] = [];

  const cars = (await getCars({ limit: 6 })).data;

  console.log("FeaturedCars: cars", cars);

  const fleetCopy = {
    available: t("available"),
    unavailable: t("unavailable"),
    perDay: t("perDay"),
    petrol: t("petrol"),
    diesel: t("diesel"),
    hybrid: t("hybrid"),
    electric: t("electric"),
    automatic: t("automatic"),
    manual: t("manual"),
    seats: t("seats", { count: 0 }),
    viewCar: t("viewCar"),
    noImage: t("noImage"),
  };

  return (
    <section className="py-20 sm:py-24">
      <Container>
        <div className="mb-12 max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            {t("label")}
          </p>

          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("title")}
          </h2>

          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            {t("description")}
          </p>
        </div>

        {cars.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 ">
            {cars.map((car) => (
              <CarCard key={car.id} car={car} copy={fleetCopy} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-14 text-center text-muted-foreground">
            <p className="text-base font-medium text-foreground">{t("description")}</p>
            <p className="mt-2 text-sm">
              The featured cars are loading slowly right now. You can still browse the full fleet below.
            </p>
          </div>
        )}

        <div className="mt-12 flex justify-center">
          <Link href={`/${locale}/cars`}>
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
