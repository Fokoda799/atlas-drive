import { CarCard } from "@/components/domain/car-card";
import { PublicCarDto } from "@/lib/types";
import { useTranslations } from "next-intl";

interface CarsGridProps {
  cars: PublicCarDto[];
  pickupAt?: string | null;
  returnAt?: string | null;
  pickupCity?: string | null;
}

export function CarsGrid({ cars, pickupAt, returnAt, pickupCity }: CarsGridProps) {
    const t = useTranslations("fleet");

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
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
      {cars.map((car) => (
        <CarCard key={car.id} car={car} copy={fleetCopy} pickupAt={pickupAt} returnAt={returnAt} pickupCity={pickupCity} />
      ))}
    </div>
  );
}