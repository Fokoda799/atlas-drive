import { getTranslations } from "next-intl/server";
import { CarCard } from "@/components/domain/car-card";
import { getCars } from "@/lib/api/cars";
import { PublicCarDto } from "@/lib/types";

interface RelatedCarsProps {
  currentCar: PublicCarDto;
}

export async function RelatedCars({ currentCar }: RelatedCarsProps) {
  const t = await getTranslations("carDetailV2");

  let cars: PublicCarDto[] = [];
  try {
    const response = await getCars({ limit: 20, sort: "recommended" });
    cars = response.data
      .filter((car) => car.id !== currentCar.id)
      .sort((a, b) => Number(b.category === currentCar.category) - Number(a.category === currentCar.category))
      .slice(0, 3);
  } catch {
    // Related cars are a nice-to-have on this page, not critical content —
    // fail silently rather than breaking the whole details page over a
    // secondary section.
    return null;
  }

  if (cars.length === 0) return null;

  return (
    <section>
      <h2 className="mb-4 text-2xl font-semibold text-foreground">{t("related.heading")}</h2>
      <div className="grid grid-cols-1 border-s border-t border-border sm:grid-cols-2 lg:grid-cols-3">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} />
        ))}
      </div>
    </section>
  );
}
