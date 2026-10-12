"use client";

import { useEffect, useRef } from "react";

import { analytics } from "@/lib/analytics";
import { publicCarToAnalyticsItem } from "@/lib/analytics/mappers";
import { PublicCarDto } from "@/lib/types";

interface TrackVehicleViewProps {
  car: PublicCarDto;
  uiLocation?: "vehicle_list" | "vehicle_detail" | "other";
}

export function TrackVehicleView({
  car,
  uiLocation = "vehicle_detail",
}: TrackVehicleViewProps) {
  const lastTrackedView = useRef<string | null>(null);
  const viewKey = JSON.stringify([
    car.id,
    car.brand,
    car.model,
    car.pricePerDay,
    car.category,
    car.transmission,
    car.fuelType,
    car.seats,
    car.doors,
    car.year,
    uiLocation,
  ]);

  useEffect(() => {
    if (lastTrackedView.current === viewKey) return;
    lastTrackedView.current = viewKey;
    analytics.viewVehicle(publicCarToAnalyticsItem(car), { ui_location: uiLocation });
  }, [car, uiLocation, viewKey]);

  return null;
}
