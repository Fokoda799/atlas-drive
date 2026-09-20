import { CarCard } from "@/components/domain/car-card";
import { analytics } from "@/lib/analytics";
import { publicCarToAnalyticsItem } from "@/lib/analytics/mappers";
import { PublicCarDto } from "@/lib/types";
import { useTranslations } from "next-intl";

interface CarsGridProps {
  cars: PublicCarDto[];
  pickupAt?: string | null;
  returnAt?: string | null;
  pickupCity?: string | null;
  page?: string;
}

export function CarsGrid({ cars, pickupAt, returnAt, pickupCity, page }: CarsGridProps) {
    const t = useTranslations("fleet");

    if (page != "loading") {
      analytics.viewVehicleList(
        cars.map((car: PublicCarDto) => publicCarToAnalyticsItem(car)),
        {
          list_id: "fleet",
          list_name: t("  title"),
          source: "vehicle_list",
          landing_page: page || undefined,
        }
      )
    }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
      {cars.map((car) => (
        <CarCard key={car.id} car={car} pickupAt={pickupAt} returnAt={returnAt} pickupCity={pickupCity} />
      ))}
    </div>
  );
}