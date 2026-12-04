
"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  DELIVERY_CITIES,
  type DeliveryCitySlug,
  getDeliveryCity,
} from "@/lib/locations";
import { RouteSelector } from "./route-selector";
import { RequestForm } from "./request-form";
import { useTranslations } from "next-intl";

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
  const routeTitle = useTranslations("hero")("routeTitle");

  const [selectedCity, setSelectedCity] = useState<DeliveryCitySlug>(
    initialCity ?? DELIVERY_CITIES[2].slug,
  );

  const formRef = useRef<HTMLDivElement>(null);

  const handleArrival = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) return;

    formRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "center",
    });
  };

  return (
    <div className="grid w-full gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.92fr)] lg:items-stretch lg:gap-12">
      <div className="flex flex-col gap-8">
        {header}

        <div className="lg:hidden [&>aside]:rounded-[20px] [&>aside>fieldset>div>div.absolute.z-20]:size-9 [&_label.group]:size-11 [&_label.group>input]:size-11">
          <legend className="mb-3 text-sm font-medium text-secondary-foreground">
            {routeTitle}
          </legend>
          <RouteSelector
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
            onArrival={handleArrival}
          />
        </div>

        <div ref={formRef} id="rental-form" className="scroll-mt-24">
          <RequestForm
            selectedCity={selectedCity}
            onCityChange={setSelectedCity}
            initialSearch={initialSearch}
          />
        </div>
      </div>

      <div className="hidden lg:block [&>aside]:rounded-[20px] [&>aside>fieldset>div>div.absolute.z-20]:size-9 [&_label.group]:size-11 [&_label.group>input]:size-11">
        <RouteSelector
          selectedCity={selectedCity}
          onSelectCity={setSelectedCity}
        />
      </div>
    </div>
  );
}
