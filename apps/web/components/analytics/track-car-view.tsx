"use client";

import { useEffect } from "react";

import { analytics } from "@/lib/analytics";
import { publicCarToAnalyticsItem } from "@/lib/analytics/mappers";
import { PublicCarDto } from "@/lib/types";

interface TrackVehicleViewProps {
  car: PublicCarDto;
  source?: "vehicle_list" | "seo_landing" | "other";
  landingPage?: string;
}

export function TrackVehicleView({
  car,
  source = "vehicle_list",
  landingPage,
}: TrackVehicleViewProps) {
  useEffect(() => {
    analytics.viewVehicle(
      publicCarToAnalyticsItem(car),
      {
        source,
        landing_page: landingPage,
      },
    );
  }, [
    car.id,
    car.brand,
    car.model,
    car.pricePerDay,
    car.category,
    car.transmission,
    source,
    landingPage,
  ]);

  return null;
}
