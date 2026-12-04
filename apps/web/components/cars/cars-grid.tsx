"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { CarCard } from "@/components/domain/car-card";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";
import { analytics } from "@/lib/analytics";
import { publicCarToAnalyticsItem } from "@/lib/analytics/mappers";
import { PublicCarDto } from "@/lib/types";
import type { DeliveryType } from "@/lib/locations";

interface CarsGridProps {
  cars: PublicCarDto[];
  pickupAt?: string | null;
  returnAt?: string | null;
  pickupCity?: string | null;
  delivery?: DeliveryType;
}

export function CarsGrid({ cars, pickupAt, returnAt, pickupCity, delivery }: CarsGridProps) {
  const tFleet = useTranslations("fleet");

  useEffect(() => {
    analytics.viewVehicleList(
      cars.map((car) => publicCarToAnalyticsItem(car)),
      {
        list_id: "fleet",
        list_name: tFleet("title"),
        ui_location: "vehicle_list",
      },
    );
  }, [cars, tFleet]);

  const helpAfter = Math.min(5, cars.length);

  return (
    <ul className="cars-grid grid grid-cols-1 border-s border-t border-border min-[900px]:grid-cols-2 min-[1000px]:grid-cols-3">
      {cars.flatMap((car, index) => [
        <li key={car.id} className="min-w-0 border-e border-b border-border">
          <CarCard
            car={car}
            pickupAt={pickupAt}
            returnAt={returnAt}
            pickupCity={pickupCity}
            delivery={delivery}
            priority={index < 3}
          />
        </li>,
        ...(index + 1 === helpAfter ? [<HelpCell key="help" />] : []),
      ])}
    </ul>
  );
}

function HelpCell() {
  const t = useTranslations("carsV2.help");

  return (
    <li className="flex min-h-[300px] flex-col justify-between gap-6 border-e border-b border-border bg-secondary px-5 py-7 text-secondary-foreground sm:px-7">
      <div>
        <h3 className="max-w-[15ch] text-2xl font-semibold leading-tight tracking-tight">
          {t("title")}
        </h3>
        <p className="mt-3 max-w-[30ch] text-sm text-panel-muted sm:text-base">
          {t("text")}
        </p>
      </div>
      <TrackedContactLink
        href="https://wa.me/212673524015"
        kind="whatsapp"
        uiLocation="other"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 w-fit items-center justify-center rounded-md border border-secondary-foreground px-4 text-sm font-medium hover:bg-green-950 hover:text-green-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {t("cta")}
      </TrackedContactLink>
    </li>
  );
}
