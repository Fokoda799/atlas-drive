"use client";

import { useState } from "react";
import { DELIVERY_CITIES, DeliveryCitySlug, getDeliveryCity } from "@/lib/locations";
import { RouteSelector } from "./route-selector";
import { RequestForm } from "./request-form";

interface HeroSearchProps {
  initialSearch?: {
    pickupCity?: string;
    pickupAt?: string;
    returnAt?: string;
    category?: string;
  };
}

export function HeroSearch({ initialSearch }: HeroSearchProps) {
  const initialCity = getDeliveryCity(initialSearch?.pickupCity)?.slug;
  const [selectedCity, setSelectedCity] = useState<DeliveryCitySlug>(
    initialCity ?? DELIVERY_CITIES[2].slug,
  );

  return (
    <div className="grid w-full items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.92fr)] lg:gap-6">
      <RequestForm selectedCity={selectedCity} initialSearch={initialSearch} />
      <RouteSelector
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
      />
    </div>
  );
}
