"use client";

import { useEffect } from "react";
import { CarCard } from "@/components/domain/car-card";
import { analytics } from "@/lib/analytics";
import { publicCarToAnalyticsItem } from "@/lib/analytics/mappers";
import { PublicCarDto } from "@/lib/types";
import { useTranslations } from "next-intl";
import type { DeliveryType } from "@/lib/locations";

interface CarsGridProps {
  cars: PublicCarDto[];
  pickupAt?: string | null;
  returnAt?: string | null;
  pickupCity?: string | null;
  delivery?: DeliveryType;
}

export function CarsGrid({ cars, pickupAt, returnAt, pickupCity, delivery }: CarsGridProps) {
  const t = useTranslations("fleet");

  useEffect(() => {
    analytics.viewVehicleList(
      cars.map((car: PublicCarDto) => publicCarToAnalyticsItem(car)),
      {
        list_id: "fleet",
        list_name: t("title"),
        ui_location: "vehicle_list",
      },
    );
  }, [cars, t]);

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
      {cars.map((car) => (
        <CarCard
          key={car.id}
          car={car}
          pickupAt={pickupAt}
          returnAt={returnAt}
          pickupCity={pickupCity}
          delivery={delivery}
        />
      ))}
    </div>
  );
}
