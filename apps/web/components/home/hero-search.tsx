"use client";

import { useState, type ReactNode } from "react";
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
  header?: ReactNode;
}

export function HeroSearch({ initialSearch, header }: HeroSearchProps) {
  const initialCity = getDeliveryCity(initialSearch?.pickupCity)?.slug;
  const [selectedCity, setSelectedCity] = useState<DeliveryCitySlug>(
    initialCity ?? DELIVERY_CITIES[2].slug,
  );

  return (
    <div className="grid w-full gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.92fr)] lg:items-stretch lg:gap-12">
      <div className="flex flex-col gap-8">
        {header}
        <RequestForm selectedCity={selectedCity} initialSearch={initialSearch} />
      </div>
      <RouteSelector
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
      />
    </div>
  );
}
