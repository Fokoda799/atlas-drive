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

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
      {cars.map((car) => (
        <CarCard key={car.id} car={car} pickupAt={pickupAt} returnAt={returnAt} pickupCity={pickupCity} />
      ))}
    </div>
  );
}