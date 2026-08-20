import { getTranslations } from "next-intl/server";
import { CarCard } from "@/components/domain/car-card";
import { getCars } from "@/lib/api/cars";
import { PublicCarDto } from "@/lib/types";

interface RelatedCarsProps {
  currentCar: PublicCarDto;
}

export async function RelatedCars({ currentCar }: RelatedCarsProps) {
  const t = await getTranslations("carDetails.related");
  const tFleet = await getTranslations("fleet");

  const fleetCopy = {
        available: tFleet("available"),
        unavailable: tFleet("unavailable"),
        perDay: tFleet("perDay"),
        petrol: tFleet("petrol"),
        diesel: tFleet("diesel"),
        hybrid: tFleet("hybrid"),
        electric: tFleet("electric"),
        automatic: tFleet("automatic"),
        manual: tFleet("manual"),
        seats: tFleet("seats", { count: 0 }),
        viewCar: tFleet("viewCar"),
        noImage: tFleet("noImage"),
    };

  let cars: PublicCarDto[] = [];
  try {
    const response = await getCars({ brand: currentCar.brand, limit: 5 });
    cars = response.data.filter((c) => c.id !== currentCar.id).slice(0, 4);
  } catch {
    // Related cars are a nice-to-have on this page, not critical content —
    // fail silently rather than breaking the whole details page over a
    // secondary section.
    return null;
  }

  if (cars.length === 0) return null;

  return (
    <section>
      <h2 className="mb-4 text-xl font-bold text-foreground">{t("heading")}</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} copy={fleetCopy} />
        ))}
      </div>
    </section>
  );
}
